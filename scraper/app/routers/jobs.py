import os
import signal
import uuid
from datetime import datetime
from multiprocessing import Process

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from scrapy.crawler import CrawlerProcess
from scrapy.utils.project import get_project_settings

router = APIRouter()

# In-memory job tracking
_jobs: dict[str, dict] = {}

# Available spiders
AVAILABLE_SPIDERS = ["trendyol", "hepsiburada", "amazon_tr", "n11", "mediamarkt"]


class StartJobRequest(BaseModel):
    spider: str


class StartAllRequest(BaseModel):
    spiders: list[str] | None = None


def _run_spider(spider_name: str):
    """Run a single spider in a separate process."""
    os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    settings = get_project_settings()
    process = CrawlerProcess(settings)
    process.crawl(spider_name)
    process.start()


@router.post("/start")
async def start_job(req: StartJobRequest):
    """Start a single spider by name."""
    if req.spider not in AVAILABLE_SPIDERS:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown spider: {req.spider}. Available: {AVAILABLE_SPIDERS}",
        )

    job_id = str(uuid.uuid4())[:8]
    proc = Process(target=_run_spider, args=(req.spider,), daemon=True)
    proc.start()

    _jobs[job_id] = {
        "id": job_id,
        "spider": req.spider,
        "pid": proc.pid,
        "status": "running",
        "started_at": datetime.utcnow().isoformat(),
        "process": proc,
    }

    return {"job_id": job_id, "spider": req.spider, "status": "started", "pid": proc.pid}


@router.post("/start-all")
async def start_all_jobs(req: StartAllRequest | None = None):
    """Start all spiders (or a subset)."""
    spiders = (req.spiders if req and req.spiders else AVAILABLE_SPIDERS)
    results = []

    for spider_name in spiders:
        if spider_name not in AVAILABLE_SPIDERS:
            results.append({"spider": spider_name, "status": "error", "detail": "Unknown spider"})
            continue

        job_id = str(uuid.uuid4())[:8]
        proc = Process(target=_run_spider, args=(spider_name,), daemon=True)
        proc.start()

        _jobs[job_id] = {
            "id": job_id,
            "spider": spider_name,
            "pid": proc.pid,
            "status": "running",
            "started_at": datetime.utcnow().isoformat(),
            "process": proc,
        }

        results.append({"job_id": job_id, "spider": spider_name, "status": "started", "pid": proc.pid})

    return {"jobs": results, "total": len(results)}


@router.get("/status")
async def get_jobs_status():
    """Get status of all jobs."""
    statuses = []
    for job_id, job in _jobs.items():
        proc = job.get("process")
        if proc and proc.is_alive():
            status = "running"
        elif proc and proc.exitcode == 0:
            status = "completed"
        elif proc and proc.exitcode is not None:
            status = "failed"
        else:
            status = job.get("status", "unknown")

        statuses.append({
            "id": job_id,
            "spider": job["spider"],
            "status": status,
            "pid": job.get("pid"),
            "started_at": job.get("started_at"),
        })

    return {"jobs": statuses, "total": len(statuses)}


@router.post("/stop/{job_id}")
async def stop_job(job_id: str):
    """Stop a running job."""
    if job_id not in _jobs:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")

    job = _jobs[job_id]
    proc = job.get("process")

    if proc and proc.is_alive():
        try:
            os.kill(proc.pid, signal.SIGTERM)
            proc.join(timeout=5)
            if proc.is_alive():
                proc.kill()
            job["status"] = "stopped"
            return {"job_id": job_id, "status": "stopped"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to stop job: {e}")
    else:
        return {"job_id": job_id, "status": "already_stopped"}


@router.get("/spiders")
async def list_spiders():
    """List available spiders."""
    return {"spiders": AVAILABLE_SPIDERS}
