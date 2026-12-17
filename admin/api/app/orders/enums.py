from enum import StrEnum


class OrderStatus(StrEnum):
    NEW = "new"
    AWAITING_CONSULTATION = "awaiting_consultation"
    IN_PROGRESS = "in_progress"
    CLARIFYING = "clarifying"
    AWAITING_PAYMENT = "awaiting_payment"
    PRODUCTION = "production"
    AWAITING_DELIVERY = "awaiting_delivery"
    DELIVERY = "delivery"
    DONE = "done"
    CANCELLED = "cancelled"
    REJECTED = "rejected"


class OrderCategory(StrEnum):
    CABINET = "cabinet"
    SHELF = "shelf"
    TABLE = "table"
    MANICURE = "manicure"
    RECEPTION = "reception"
    VISAGE = "visage"
    FITTING = "fitting"
    MIRROR_HANGER = "mirror_hanger"
    MISC = "misc"
    TURNKEY = "turnkey"
