from alembic import context
from app.core.db import Base, engine
import app.models  # noqa: F401  (register tables)

target_metadata = Base.metadata


def run():
    if context.is_offline_mode():
        context.configure(dialect_name="mysql", target_metadata=target_metadata, literal_binds=True)
        with context.begin_transaction():
            context.run_migrations()
        return
    with engine.connect() as conn:
        context.configure(connection=conn, target_metadata=target_metadata, compare_type=True)
        with context.begin_transaction():
            context.run_migrations()


run()
