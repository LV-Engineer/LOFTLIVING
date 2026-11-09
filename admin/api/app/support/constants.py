from app.support.enums import SupportStatus

SUPPORT_LIMIT = 200
SOURCES = {
    SupportStatus.IN_PROGRESS: (SupportStatus.NEW,),
    SupportStatus.RESOLVED: (SupportStatus.IN_PROGRESS,),
}
