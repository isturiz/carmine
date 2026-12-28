# Guía: dejar a Claude Code construyendo Carmine

## Arrancar

Desde una terminal normal, no desde una sesión de Claude Code:

```sh
cd carmine
tools/autopilot.sh 1     # una sola sesión, para ver cómo trabaja
tools/autopilot.sh       # sin límite, en esta terminal

# sin límite, en segundo plano: sigue aunque cierres la terminal
nohup tools/autopilot.sh >>.autopilot/console.log 2>&1 &
```

Solo puede haber uno en marcha. Si ya hay otro, el segundo avisa y termina.

Cada vuelta abre una sesión nueva, que lee `docs/STATE.md`, hace una tarea, la prueba, hace commit y deja escrito lo que sigue. El progreso vive en esos archivos y en Git, no en la memoria de la conversación. Por eso puedes parar y retomar cuando quieras.

Deja el Mac enchufado y con la tapa abierta. El script evita que se duerma mientras está en marcha.

## Seguir el progreso

```sh
tail -f .autopilot/console.log       # qué está pasando, si corre en segundo plano
git log --oneline                    # qué ha hecho
cat docs/STATE.md                    # por dónde va, qué está bloqueado y los números de conformidad
ls -t .autopilot/logs | head         # el registro completo de cada sesión
```

## Parar

- `touch .autopilot/stop`: termina la sesión actual y para.
- `Ctrl+C`, o `kill $(cat .autopilot/pid)` si está en segundo plano: para ya. La siguiente sesión recoge o descarta lo que quedó a medias.

El script también para solo en tres casos: el plan está completo, `docs/STATE.md` dice `Status: blocked`, o hay tres sesiones seguidas sin ningún commit.

Si se agota el límite de uso, espera 10 minutos y lo reintenta, cada vez con más espera, hasta un máximo de una hora entre intentos.

## Poner límites

```sh
MAX_HOURS=4 tools/autopilot.sh       # duración máxima de cada sesión (por defecto 6)
BUDGET_USD=20 tools/autopilot.sh     # tope por sesión, según la estimación de Claude Code
```

## Cambiar el rumbo

| Para | Edita |
|---|---|
| Cambiar qué se hace ahora | la lista `Next` de `docs/STATE.md` |
| Cambiar fases o criterios | `docs/PLAN.md` |
| Cambiar reglas | `CLAUDE.md` |
| Permitir otro dominio o carpeta | `.claude/settings.json` |

Edítalos con el piloto parado, y haz commit.

## Qué puede hacer y qué no

- Trabaja en modo auto dentro del sandbox de Claude Code. Solo escribe en esta carpeta, en las de Blood y en la temporal.
- No carga tus servidores MCP ni conectores.
- Puede hacer `git push`, pero no forzarlo, y no puede leer `~/.ssh`. Tu configuración de Git no cambia.
- Los commits del piloto automático van sin firmar, porque trabaja sin nadie delante y el sandbox le oculta la clave. En una sesión normal van siempre firmados. Si quieres firmar los del piloto antes de subirlos: `git rebase -S --force-rebase origin/main`.
- Algunas pruebas tienen que salir del sandbox: ventanas, aislamiento de páginas y webs reales. Cada una la revisa el clasificador del modo auto.

El sandbox y las reglas reducen el riesgo, pero no son una garantía. Para aislarlo del todo, ejecútalo en otra cuenta de macOS o en una máquina virtual.

## Qué revisar tú

- **Al terminar cada fase:** abre el navegador y úsalo unos minutos. Los tests no ven todo lo que ve una persona.
- **De vez en cuando:** que los números de `docs/STATE.md` suban y que `tests/expected/` no pierda entradas.
- **Nunca:** entrar con cuentas reales. El TLS de Blood no está auditado, y este motor tampoco.
