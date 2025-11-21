from datetime import datetime
from . import db
import uuid

def gen_uuid():
    return str(uuid.uuid4())


class PasswordResetCode(db.Model):
    __tablename__ = 'password_reset_code'

    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    usuario_id = db.Column(db.String(36), db.ForeignKey('usuario.id_usuario'), nullable=False)
    code = db.Column(db.String(10), nullable=False)
    expires_at = db.Column(db.DateTime, nullable=False)
    used = db.Column(db.Boolean, default=False, nullable=False)

    def is_expired(self):
        return datetime.utcnow() > self.expires_at
