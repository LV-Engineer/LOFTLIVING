from app.social.enums import SocialStatus

SOCIAL_LIMIT = 200
SOURCE_PREFIX = "post_"
APPROVABLE = (SocialStatus.PENDING_APPROVAL, SocialStatus.FAILED)
REGENERABLE = (SocialStatus.PENDING_APPROVAL, SocialStatus.FAILED)
DELETABLE = (
    SocialStatus.NEW,
    SocialStatus.PENDING_APPROVAL,
    SocialStatus.APPROVED,
    SocialStatus.FAILED,
)
