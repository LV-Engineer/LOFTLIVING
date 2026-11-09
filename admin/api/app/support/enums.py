from enum import StrEnum


class SupportStatus(StrEnum):
    NEW = "new"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"


class SupportTopic(StrEnum):
    CHANGE = "change"
    CANCEL = "cancel"
    DAMAGED = "damaged"
    OTHER = "other"
