from datetime import datetime


def crear_parametros_pomodoro(nueva_sesion, duracion_trabajo, duracion_descanso,
                       ciclos_objetivo, modo_no_distraccion):
   """Crear y persistir parámetros iniciales de una sesión Pomodoro.

   Este código se ejecuta explícitamente desde la lógica que crea la sesión
   para evitar errores en tiempo de importación.
   """
   # Importar aquí para evitar posibles ciclos de importación al cargar el módulo
   from app.models import SesionTecnicaParam, db

   parametros = [
      {'parametro': 'duracion_trabajo', 'valor': str(duracion_trabajo)},
      {'parametro': 'duracion_descanso', 'valor': str(duracion_descanso)},
      {'parametro': 'ciclos_objetivo', 'valor': str(ciclos_objetivo)},
      {'parametro': 'ciclos_completados', 'valor': '0'},
      {'parametro': 'fase_actual', 'valor': 'trabajo'},
      {'parametro': 'tiempo_inicio_fase', 'valor': datetime.utcnow().isoformat()},
      {'parametro': 'modo_no_distraccion', 'valor': str(modo_no_distraccion)}
   ]

   for param in parametros:
      sesion_param = SesionTecnicaParam(
         id_sesion=nueva_sesion.id_sesion,
         parametro=param['parametro'],
         valor=param['valor']
      )
      db.session.add(sesion_param)
   # No confirmamos la transacción aquí: el llamador debería controlar commit/rollback


class PomodoroService:
   """Servicio mínimo para manejar creación/inicio de sesiones Pomodoro.

   Implementación reducida: crea la técnica Pomodoro si no existe, crea la
   sesión y agrega los parámetros iniciales usando `crear_parametros_pomodoro`.
   """

   @staticmethod
   def iniciar_pomodoro(usuario_id, duracion_trabajo=25, duracion_descanso=5,
                   ciclos_objetivo=4, modo_no_distraccion=False):
      # Importar modelos dentro del método para evitar ciclos de importación
      from app.models import Sesion, Tecnica, db

      # Buscar una técnica existente llamada 'Pomodoro' (insensible a mayúsculas)
      tecnica = Tecnica.query.filter(Tecnica.nombre.ilike('%pomodoro%')).first()
      if not tecnica:
         tecnica = Tecnica(nombre='Pomodoro', descripcion='Técnica Pomodoro', duracion_estimada=duracion_trabajo, categoria='productividad')
         db.session.add(tecnica)
         db.session.commit()

      nueva_sesion = Sesion(usuario_id=usuario_id, tecnica_id=tecnica.id_tecnica, estado='Iniciada')
      db.session.add(nueva_sesion)
      db.session.commit()

      # Agregar parámetros iniciales y confirmar
      crear_parametros_pomodoro(nueva_sesion, duracion_trabajo, duracion_descanso, ciclos_objetivo, modo_no_distraccion)
      db.session.commit()

      return nueva_sesion.to_dict()
