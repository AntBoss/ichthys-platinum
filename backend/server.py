from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import re
import time
import uuid
import logging
import secrets
from collections import defaultdict, deque
from datetime import datetime, timezone, timedelta
from typing import Annotated, Any, Optional

import bcrypt
import jwt
import requests
from bson import ObjectId
from fastapi import FastAPI, APIRouter, Request, Response, HTTPException, Depends, UploadFile, File
from fastapi.concurrency import run_in_threadpool
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, BeforeValidator, ConfigDict, EmailStr, field_validator
from starlette.middleware.cors import CORSMiddleware

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("zair")

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]

JWT_ALGORITHM = "HS256"
APP_NAME = "maison-zair"
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
storage_key = None

PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude_none=True)
        data.pop("_id", None)
        return data


class Enquiry(BaseDocument):
    reference: str
    name: str
    email: str
    phone: str = ""
    country: str = ""
    preferred_contact: str = "email"
    subject: str = "The Ichthys"
    message: str
    consent_version: str
    consent_at: str
    status: str = "new"
    created_at: str


class MediaFile(BaseDocument):
    storage_path: str
    original_filename: str
    content_type: str
    size: int
    is_deleted: bool = False
    created_at: str


# ---------- helpers ----------
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def make_token(sub: str, kind: str, minutes: int, email: str = "") -> str:
    payload = {"sub": sub, "email": email, "type": kind, "exp": datetime.now(timezone.utc) + timedelta(minutes=minutes)}
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, uid: str, email: str):
    response.set_cookie("access_token", make_token(uid, "access", 15, email), httponly=True, secure=True, samesite="none", max_age=900, path="/")
    response.set_cookie("refresh_token", make_token(uid, "refresh", 60 * 24 * 7), httponly=True, secure=True, samesite="none", max_age=604800, path="/")


async def current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    auth = request.headers.get("Authorization", "")
    if not token and auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    if payload.get("type") != "access":
        raise HTTPException(401, "Invalid token type")
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])}, {"password_hash": 0})
    if not user or user.get("role") != "admin":
        raise HTTPException(401, "User not found")
    return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name", "Owner"), "role": user["role"]}


_hits: dict = defaultdict(deque)


def rate_limit(key: str, limit: int, window: int):
    q = _hits[key]
    t = time.time()
    while q and q[0] < t - window:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, "Too many requests. Please try again later.")
    q.append(t)


def client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    return fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "unknown")


def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": os.environ.get("EMERGENT_LLM_KEY")}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    resp = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(), "Content-Type": content_type}, data=data, timeout=180)
    if resp.status_code == 404:
        resp = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(True), "Content-Type": content_type}, data=data, timeout=180)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str):
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage()}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


# ---------- app ----------
app = FastAPI(title="Maison Zair API", docs_url=None, redoc_url=None, openapi_url=None)
api = APIRouter(prefix="/api")


@app.middleware("http")
async def security_headers(request: Request, call_next):
    if request.method in ("POST", "PUT", "PATCH", "DELETE") and request.url.path.startswith("/api/admin"):
        origin = request.headers.get("origin")
        allowed = [o.strip() for o in os.environ["FRONTEND_URL"].split(",")]
        if origin and origin not in allowed:
            return Response("Forbidden origin", status_code=403)
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if not request.url.path.startswith("/api/media"):
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
    response.headers["X-Robots-Tag"] = "noindex"
    if request.url.path.startswith("/api/admin") or request.url.path in ("/api/content", "/api/enquiries"):
        response.headers["Cache-Control"] = "no-store"
    return response


@api.get("/")
async def root():
    return {"service": "Maison Zair", "status": "ok"}


# ---- auth ----
class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class PasswordChangeIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=12, max_length=200)


@api.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.lower()
    ident = f"{client_ip(request)}:{email}"
    rec = await db.login_attempts.find_one({"identifier": ident})
    if rec and rec.get("locked_until") and rec["locked_until"] > datetime.now(timezone.utc).replace(tzinfo=None):
        raise HTTPException(429, "Too many failed attempts. Try again in 15 minutes.")
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        count = (rec or {}).get("count", 0) + 1
        upd = {"count": count}
        if count >= 5:
            upd = {"count": 0, "locked_until": datetime.now(timezone.utc) + timedelta(minutes=15)}
        await db.login_attempts.update_one({"identifier": ident}, {"$set": upd}, upsert=True)
        raise HTTPException(401, "Invalid email or password")
    await db.login_attempts.delete_many({"identifier": ident})
    uid = str(user["_id"])
    set_auth_cookies(response, uid, email)
    return {"id": uid, "email": email, "name": user.get("name", "Owner"), "role": user["role"]}


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/", secure=True, samesite="none")
    response.delete_cookie("refresh_token", path="/", secure=True, samesite="none")
    return {"ok": True}


@api.get("/auth/me")
async def me(user: dict = Depends(current_admin)):
    return user


@api.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(401, "No refresh token")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid refresh token")
    if payload.get("type") != "refresh":
        raise HTTPException(401, "Invalid token type")
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
    if not user:
        raise HTTPException(401, "User not found")
    response.set_cookie("access_token", make_token(str(user["_id"]), "access", 15, user["email"]), httponly=True, secure=True, samesite="none", max_age=900, path="/")
    return {"ok": True}


@api.post("/admin/password")
async def change_password(body: PasswordChangeIn, user: dict = Depends(current_admin)):
    doc = await db.users.find_one({"_id": ObjectId(user["id"])})
    if not verify_password(body.current_password, doc["password_hash"]):
        raise HTTPException(400, "Current password is incorrect")
    await db.users.update_one({"_id": doc["_id"]}, {"$set": {"password_hash": hash_password(body.new_password)}})
    return {"ok": True}


# ---- content ----
@api.get("/content")
async def get_content():
    doc = await db.site_content.find_one({"key": "site"}, {"_id": 0, "key": 0})
    return {"content": (doc or {}).get("data", {}), "updated_at": (doc or {}).get("updated_at")}


class ContentIn(BaseModel):
    data: dict[str, Any]


@api.put("/admin/content")
async def put_content(body: ContentIn, user: dict = Depends(current_admin)):
    ts = now_iso()
    prev = await db.site_content.find_one({"key": "site"}, {"_id": 0})
    if prev:
        await db.content_history.insert_one({**prev, "archived_at": ts})
    await db.site_content.update_one({"key": "site"}, {"$set": {"data": body.data, "updated_at": ts, "updated_by": user["email"]}}, upsert=True)
    return {"ok": True, "updated_at": ts}


# ---- enquiries ----
CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    country: str = Field(default="", max_length=80)
    preferred_contact: str = Field(default="email", pattern="^(email|phone)$")
    subject: str = Field(default="The Ichthys", max_length=120)
    message: str = Field(min_length=10, max_length=4000)
    consent: bool
    consent_version: str = Field(max_length=40)
    website: str = Field(default="", max_length=200)
    elapsed_ms: int = 0

    @field_validator("name", "phone", "country", "subject", "message")
    @classmethod
    def clean(cls, v: str) -> str:
        return CONTROL.sub("", v).strip()


@api.post("/enquiries", status_code=201)
async def create_enquiry(body: EnquiryIn, request: Request):
    rate_limit(f"enq:{client_ip(request)}", 5, 600)
    if not body.consent:
        raise HTTPException(422, "Please acknowledge the Privacy Policy to send your enquiry.")
    reference = "MZ-" + secrets.token_hex(3).upper()
    if body.website or body.elapsed_ms < 2500:
        logger.info("Enquiry dropped by spam filter")
        return {"ok": True, "reference": reference}
    ts = now_iso()
    enq = Enquiry(reference=reference, name=body.name, email=body.email.lower(), phone=body.phone, country=body.country,
                  preferred_contact=body.preferred_contact, subject=body.subject, message=body.message,
                  consent_version=body.consent_version, consent_at=ts, created_at=ts)
    await db.enquiries.insert_one(enq.to_mongo())
    return {"ok": True, "reference": reference}


@api.get("/admin/enquiries")
async def list_enquiries(user: dict = Depends(current_admin)):
    docs = await db.enquiries.find().sort("created_at", -1).to_list(500)
    return [Enquiry.from_mongo(d).model_dump() for d in docs]


class EnquiryStatus(BaseModel):
    status: str = Field(pattern="^(new|in_progress|responded|archived)$")


@api.patch("/admin/enquiries/{eid}")
async def update_enquiry(eid: str, body: EnquiryStatus, user: dict = Depends(current_admin)):
    res = await db.enquiries.update_one({"_id": ObjectId(eid)}, {"$set": {"status": body.status}})
    if not res.matched_count:
        raise HTTPException(404, "Enquiry not found")
    return {"ok": True}


@api.delete("/admin/enquiries/{eid}")
async def delete_enquiry(eid: str, user: dict = Depends(current_admin)):
    res = await db.enquiries.delete_one({"_id": ObjectId(eid)})
    if not res.deleted_count:
        raise HTTPException(404, "Enquiry not found")
    return {"ok": True}


# ---- media ----
ALLOWED = {
    "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/svg+xml": "svg",
    "video/mp4": "mp4", "video/webm": "webm", "text/vtt": "vtt",
}
MAX_BYTES = 200 * 1024 * 1024


@api.post("/admin/upload")
async def upload(file: UploadFile = File(...), user: dict = Depends(current_admin)):
    ctype = file.content_type or ""
    if file.filename and file.filename.lower().endswith(".vtt"):
        ctype = "text/vtt"
    if ctype not in ALLOWED:
        raise HTTPException(415, "Unsupported file type. Use JPG, PNG, WebP, AVIF, SVG, MP4, WebM or VTT.")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "File exceeds 200 MB")
    path = f"{APP_NAME}/media/{uuid.uuid4()}.{ALLOWED[ctype]}"
    try:
        result = await run_in_threadpool(put_object, path, data, ctype)
    except Exception as e:
        logger.error(f"Upload failed: {e}")
        raise HTTPException(502, "Storage upload failed")
    mf = MediaFile(storage_path=result["path"], original_filename=(file.filename or "")[:200], content_type=ctype, size=result.get("size", len(data)), created_at=now_iso())
    await db.media.insert_one(mf.to_mongo())
    return {"url": f"/api/media/{result['path']}", "content_type": ctype, "original_filename": mf.original_filename}


@api.get("/admin/media")
async def list_media(user: dict = Depends(current_admin)):
    docs = await db.media.find({"is_deleted": False}).sort("created_at", -1).to_list(500)
    return [{**MediaFile.from_mongo(d).model_dump(), "url": f"/api/media/{d['storage_path']}"} for d in docs]


@api.get("/media/{path:path}")
async def serve_media(path: str):
    rec = await db.media.find_one({"storage_path": path, "is_deleted": False})
    if not rec:
        raise HTTPException(404, "Not found")
    data, _ = await run_in_threadpool(get_object, path)
    headers = {"Cache-Control": "public, max-age=31536000, immutable", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'"}
    return Response(content=data, media_type=rec["content_type"], headers=headers)


# ---- IndexNow ----
@api.post("/admin/indexnow")
async def indexnow(user: dict = Depends(current_admin)):
    key, site = os.environ.get("INDEXNOW_KEY"), os.environ.get("SITE_URL")
    if not key or not site:
        raise HTTPException(400, "IndexNow is not configured. Set INDEXNOW_KEY and SITE_URL once the domain is live.")
    host = site.split("//")[-1].strip("/")
    paths = ["/", "/the-ichthys", "/the-making-of", "/the-presentation", "/the-maison", "/contact"]
    payload = {"host": host, "key": key, "keyLocation": f"{site.rstrip('/')}/{key}.txt", "urlList": [site.rstrip("/") + p for p in paths]}
    r = await run_in_threadpool(lambda: requests.post("https://api.indexnow.org/indexnow", json=payload, timeout=20))
    return {"ok": r.status_code in (200, 202), "status": r.status_code}


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.environ["FRONTEND_URL"].split(",")],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.enquiries.create_index("created_at")
    await db.media.create_index("storage_path")
    email = os.environ["ADMIN_EMAIL"].lower()
    if not await db.users.find_one({"email": email}):
        await db.users.insert_one({"email": email, "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]), "name": "Owner", "role": "admin", "created_at": now_iso()})
    try:
        await run_in_threadpool(init_storage)
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")


@app.on_event("shutdown")
async def shutdown():
    client.close()
