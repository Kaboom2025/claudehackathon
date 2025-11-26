"""In-memory storage for testing without database"""

from typing import Dict, List, Optional
from datetime import datetime
from uuid import uuid4


class InMemoryStorage:
    """Simple in-memory storage for testing"""

    def __init__(self):
        self.users: Dict[str, Dict] = {}
        self.resumes: Dict[str, Dict] = {}
        self.repos: Dict[int, Dict] = {}
        self.history: List[Dict] = []
        self._repo_counter = 0

    # User operations
    def get_user(self, user_id: str) -> Optional[Dict]:
        return self.users.get(user_id)

    def upsert_user(self, user_data: Dict) -> Dict:
        user_id = user_data.get("id") or str(uuid4())
        user = {
            "id": user_id,
            "email": user_data.get("email"),
            "first_name": user_data.get("first_name"),
            "last_name": user_data.get("last_name"),
            "profile_image_url": user_data.get("profile_image_url"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        self.users[user_id] = user
        return user

    # Resume operations
    def get_user_resume(self, user_id: str) -> Optional[Dict]:
        if user_id in self.resumes:
            return self.resumes[user_id]
        return None

    def upsert_user_resume(self, data: Dict) -> Dict:
        user_id = data["user_id"]
        resume = {
            "id": 1,
            "user_id": user_id,
            "resume_latex": data["resume_latex"],
            "additional_projects": data.get("additional_projects"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        self.resumes[user_id] = resume
        return resume

    # GitHub repo operations
    def get_user_github_repos(self, user_id: str) -> List[Dict]:
        return [
            repo for repo in self.repos.values()
            if repo["user_id"] == user_id
        ]

    def add_user_github_repo(self, data: Dict) -> Dict:
        self._repo_counter += 1
        repo = {
            "id": self._repo_counter,
            "user_id": data["user_id"],
            "repo_url": data["repo_url"],
            "repo_name": data["repo_name"],
            "description": data.get("description"),
            "language": data.get("language"),
            "is_selected": True,
            "created_at": datetime.utcnow(),
        }
        self.repos[self._repo_counter] = repo
        return repo

    def delete_user_github_repo(self, repo_id: int, user_id: str) -> None:
        if repo_id in self.repos and self.repos[repo_id]["user_id"] == user_id:
            del self.repos[repo_id]

    def toggle_github_repo_selection(
        self, repo_id: int, user_id: str, is_selected: bool
    ) -> None:
        if repo_id in self.repos and self.repos[repo_id]["user_id"] == user_id:
            self.repos[repo_id]["is_selected"] = is_selected

    # History operations
    def get_optimization_history(self, user_id: str) -> List[Dict]:
        return [
            entry for entry in self.history
            if entry["user_id"] == user_id
        ][:10]

    def add_optimization_history(self, data: Dict) -> Dict:
        entry = {
            "id": len(self.history) + 1,
            "user_id": data["user_id"],
            "job_description": data["job_description"],
            "optimized_latex": data["optimized_latex"],
            "selected_items": data.get("selected_items"),
            "keywords": data.get("keywords"),
            "created_at": datetime.utcnow(),
        }
        self.history.append(entry)
        return entry


# Global in-memory storage instance
memory_storage = InMemoryStorage()
