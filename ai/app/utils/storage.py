from typing import Dict, Any, Optional
from datetime import datetime
import threading

class TaskStorage:
    def __init__(self):
        self._storage: Dict[str, Dict[str, Any]] = {}
        self._lock = threading.Lock()
    
    def create_task(self, task_id: str, initial_data: Dict[str, Any]):
        with self._lock:
            self._storage[task_id] = {
                **initial_data,
                "created_at": datetime.now(),
                "updated_at": datetime.now()
            }
    
    def update_task(self, task_id: str, status: str, progress: int, message: str):
        with self._lock:
            if task_id in self._storage:
                self._storage[task_id].update({
                    "status": status,
                    "progress": progress,
                    "message": message,
                    "updated_at": datetime.now()
                })
    
    def get_task(self, task_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            return self._storage.get(task_id)
    
    def set_result(self, task_id: str, result: Dict[str, Any]):
        with self._lock:
            if task_id in self._storage:
                self._storage[task_id]["result"] = result
                self._storage[task_id]["updated_at"] = datetime.now()

# 전역 인스턴스
task_storage = TaskStorage()