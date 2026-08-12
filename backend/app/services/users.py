from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.user import User
from app.repositories.user import UserRepository
from app.schemas.user import UserCreate, UserUpdate


class UserService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = UserRepository(db)

    def create(self, data: UserCreate) -> User:
        values = data.model_dump(exclude={"password"})
        values["email"] = data.email.lower()
        user = User(**values, hashed_password=hash_password(data.password))
        self.repo.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update(self, user: User, data: UserUpdate) -> User:
        changes = data.model_dump(exclude_unset=True)
        password = changes.pop("password", None)
        if password:
            user.hashed_password = hash_password(password)
        for key, value in changes.items():
            setattr(user, key, value.lower() if key == "email" else value)
        self.db.commit()
        self.db.refresh(user)
        return user
