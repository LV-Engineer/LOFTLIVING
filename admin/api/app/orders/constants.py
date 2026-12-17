from app.orders.enums import OrderCategory, OrderStatus

ORDERS_LIMIT = 200
CATEGORY_NAMES = {
    OrderCategory.CABINET: "Тумба",
    OrderCategory.SHELF: "Стелаж чи полички",
    OrderCategory.TABLE: "Стіл",
    OrderCategory.MANICURE: "Манікюрний стіл",
    OrderCategory.RECEPTION: "Ресепшн чи стійка",
    OrderCategory.VISAGE: "Візажна зона",
    OrderCategory.FITTING: "Примірочна",
    OrderCategory.MIRROR_HANGER: "Дзеркала чи вішаки",
    OrderCategory.MISC: "Консоль, банкетка чи подіум",
    OrderCategory.TURNKEY: "Проєкт під ключ",
}
TAKEABLE_STATUSES = (OrderStatus.NEW, OrderStatus.AWAITING_CONSULTATION)
WEIGHT_EDITABLE_STATUSES = (OrderStatus.PRODUCTION,)
PRICE_EDITABLE_STATUSES = (OrderStatus.IN_PROGRESS, OrderStatus.CLARIFYING)
TRANSITIONS = {
    OrderStatus.NEW: (OrderStatus.IN_PROGRESS, OrderStatus.CANCELLED),
    OrderStatus.AWAITING_CONSULTATION: (OrderStatus.IN_PROGRESS, OrderStatus.CANCELLED),
    OrderStatus.IN_PROGRESS: (OrderStatus.CLARIFYING, OrderStatus.AWAITING_PAYMENT, OrderStatus.CANCELLED),
    OrderStatus.CLARIFYING: (OrderStatus.IN_PROGRESS, OrderStatus.CANCELLED),
    OrderStatus.AWAITING_PAYMENT: (OrderStatus.PRODUCTION, OrderStatus.CANCELLED),
    OrderStatus.PRODUCTION: (OrderStatus.AWAITING_DELIVERY,),
    OrderStatus.AWAITING_DELIVERY: (OrderStatus.DELIVERY,),
    OrderStatus.DELIVERY: (OrderStatus.DONE, OrderStatus.REJECTED),
    OrderStatus.DONE: (),
    OrderStatus.CANCELLED: (),
    OrderStatus.REJECTED: (),
}
SOURCES = {
    target: tuple(
        source
        for source, targets in TRANSITIONS.items()
        if target in targets and (target == OrderStatus.CANCELLED or source not in TAKEABLE_STATUSES)
    )
    for target in OrderStatus
}
MANAGER_STATUSES = frozenset(target for target, sources in SOURCES.items() if sources)
