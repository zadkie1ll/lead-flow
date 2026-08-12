import logging
from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.integrations.telegram import TelegramGateway
from app.models.lead import Lead
from app.models.user import User, UserRole
from app.repositories.lead import LeadRepository
from app.schemas.lead import LeadCreate, LeadUpdate

logger = logging.getLogger(__name__)


class NoAvailableManagerError(Exception):
    pass


class LeadService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = LeadRepository(db)

    def create(self, data: LeadCreate) -> Lead:
        values = data.model_dump(exclude={"auto_assign"})
        if data.auto_assign and data.manager_id is None:
            values["manager_id"] = self.select_manager().id
        lead = Lead(**values)
        if lead.manager_id:
            lead.transferred_at = datetime.now(UTC)
        self.repo.add(lead)
        self.db.commit()
        lead = self.repo.get(lead.id)
        logger.info("Lead created", extra={"lead_id": lead.id, "source": lead.source})
        if lead.manager:
            self._notify_manager(lead)
        return lead

    def _notify_manager(self, lead: Lead) -> None:
        manager = lead.manager
        if not settings.telegram_bot_token or not manager.telegram_chat_id:
            return
        text = (
            f"Новый лид: {lead.name or 'Без имени'}\n"
            f"Телефон: {lead.phone}\n"
            f"Источник: {lead.source}"
        )
        if lead.comment:
            text += f"\nКомментарий: {lead.comment}"
        try:
            TelegramGateway(settings.telegram_bot_token).send(manager.telegram_chat_id, text)
        except Exception:
            logger.exception("Cannot send Telegram notification", extra={"lead_id": lead.id})

    def select_manager(self) -> User:
        """Choose the least-loaded available manager, then the least recently assigned."""
        now = datetime.now(UTC)
        rows = self.db.execute(
            select(User, func.count(Lead.id), func.max(Lead.transferred_at))
            .outerjoin(Lead, Lead.manager_id == User.id)
            .where(User.role == UserRole.MANAGER, User.is_active.is_(True))
            .group_by(User.id)
        ).all()
        available = [
            row for row in rows if row[0].is_available_at(now, settings.distribution_timezone)
        ]
        if not available:
            raise NoAvailableManagerError("Сейчас нет менеджеров на смене")
        manager, _, _ = min(
            available,
            key=lambda row: (
                row[1],
                row[2].timestamp() if row[2] else float("-inf"),
                row[0].id,
            ),
        )
        return manager

    def update(self, lead: Lead, data: LeadUpdate) -> Lead:
        changes = data.model_dump(exclude_unset=True)
        if "manager_id" in changes and changes["manager_id"] != lead.manager_id:
            lead.transferred_at = datetime.now(UTC) if changes["manager_id"] else None
        for key, value in changes.items():
            setattr(lead, key, value)
        self.db.commit()
        logger.info("Lead updated", extra={"lead_id": lead.id})
        return self.repo.get(lead.id)
