# Guía Didáctica de Modelos Dinámicos Bidimensionales
#### Phase Plane Analyzer — Versión 1.4

Esta guía reúne el catálogo canónico de sistemas de ecuaciones diferenciales ordinarias bidimensionales ($2 \times 2$) implementados en **pplaneX (Phase Plane Analyzer)**. Cada modelo incluye su formulación matemática, una guía práctica de experimentación en el plano de fase y referencias conceptuales clásicas.

### Creando Sus Propios Modelos (Sintaxis Matemática)

Al utilizar la pestaña **Mis Modelos** en la Galería, puede definir sus propios sistemas de Ecuaciones Diferenciales Ordinarias (EDOs). pplaneX utiliza un evaluador matemático estricto; por lo tanto, es fundamental seguir las reglas de sintaxis a continuación:

- **Multiplicación Explícita (¡Muy Importante!):** A diferencia de la escritura matemática en papel, la computadora exige el asterisco `*` para cualquier multiplicación.
  * [Incorrecto]: `2x` o `x(1-y)`
  * [Correcto]: `2*x` o `x*(1-y)`
- **Operadores Básicos:**
  * `+` (suma), `-` (resta)
  * `*` (multiplicación), `/` (división)
  * `^` (potencia, ej.: `x^2`)
- **Funciones Soportadas:**
  * **Trigonométricas:** `sin()`, `cos()`, `tan()`
  * **Exponenciales y Logarítmicas:** `exp()` (base *e*), `log()` o `ln()` (logaritmo natural), `log10()` (base 10)
  * **Otras:** `sqrt()` (raíz cuadrada), `abs()` (valor absoluto)

**Ejemplo práctico de escritura:**
Para ingresar el sistema $x' = -y + x(1 - x^2 - y^2)$, debe escribir en el campo `dx/dt`:
`-y + x*(1 - x^2 - y^2)`

---

# I. Biomatemática & Dinámica Poblacional

---

### 1. Modelo Depredador-Presa (Lotka-Volterra)

#### Formulación Matemática y Parámetros
El modelo clásico de Lotka y Volterra describe la interacción de depredación entre dos especies en un entorno homogéneo, desconsiderando la capacidad de carga ambiental para las presas:

$$\frac{dx}{dt} = \alpha x - \beta x y = x(\alpha - \beta y)$$
$$\frac{dy}{dt} = \delta x y - \gamma y = y(\delta x - \gamma)$$

- **Variables de Estado:**
  * $x(t) \ge 0$: Densidad de la población de presas.
  * $y(t) \ge 0$: Densidad de la población de depredadores.
- **Parámetros Típicos:**
  * $\alpha = 1.0$: Tasa intrínseca de crecimiento de la presa en ausencia de depredadores.
  * $\beta = 0.5$: Tasa de depredación (frecuencia de captura y consumo).
  * $\delta = 0.5$: Eficiencia de conversión biológica de presas consumidas en nuevos depredadores.
  * $\gamma = 1.0$: Tasa de mortalidad per cápita de los depredadores.
- **Puntos de Equilibrio e Invariante:**
  * $(0, 0)$: Punto de silla inestable.
  * $(x^*, y^*) = \left(\frac{\gamma}{\delta}, \frac{\alpha}{\beta}\right) = (2.0, 2.0)$: Centro conservativo linealmente neutro.
  * Posee una integral primera conservada: $V(x, y) = \delta x - \gamma \ln(x) + \beta y - \alpha \ln(y) = \text{constante}$.

#### Guía Práctica de Exploración
1. **Isoclinas Nulas:** Observe las nulclinas ortogonales: $\frac{dx}{dt} = 0 \implies x = 0$ o $y = 2.0$; $\frac{dy}{dt} = 0 \implies y = 0$ o $x = 2.0$.
2. **Órbitas Cerradas:** Haga clic en condiciones iniciales a diferentes distancias de $(2.0, 2.0)$ (ej.: $(2.5, 2.0)$, $(3.5, 2.0)$, $(5.0, 2.0)$). Observe que todas las soluciones forman ciclos cerrados gobernados por la energía conservada $V(x, y)$.
3. **Serie Temporal:** Abra la ventana de *Soluciones vs Tiempo* y constate el clásico desfase de un cuarto de ciclo entre el pico de presas y el subsecuente pico de depredadores.

#### Referencias Conceptuales
- Lotka, A. J. (1925). *Elements of Physical Biology*. Williams & Wilkins, Baltimore.
- Volterra, V. (1926). *Variazioni e fluttuazioni del numero d'individui in specie animali conviventi*. Mem. Accad. Lincei, 2, 31-113.
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction* (3rd ed.). Springer.

---

### 2. Competencia entre Dos Especies (Murray)

#### Formulación Matemática y Parámetros
Describe la dinámica de dos especies biológicas que compiten por los mismos nichos o recursos alimenticios, incorporando crecimiento logístico para ambas:

$$\frac{dx}{dt} = r_1 x \left(1 - \frac{x}{K_1} - \alpha_{12} \frac{y}{K_1}\right)$$
$$\frac{dy}{dt} = r_2 y \left(1 - \frac{y}{K_2} - \alpha_{21} \frac{x}{K_2}\right)$$

- **Variables de Estado:**
  * $x(t) \ge 0$: Densidad de la especie competidora 1.
  * $y(t) \ge 0$: Densidad de la especie competidora 2.
- **Parámetros Típicos:**
  * $r_1 = 1.0, r_2 = 1.0$: Tasas intrínsecas de crecimiento per cápita.
  * $K_1 = 3.0, K_2 = 3.0$: Capacidades de carga individuales del hábitat.
  * $\alpha_{12} = 0.5, \alpha_{21} = 0.7$: Coeficientes de inhibición interespecífica recíproca.
- **Fenomenología:**
  * Cuando $\alpha_{12} < 1$ y $\alpha_{21} < 1$, el sistema admite **coexistencia estable** en un nodo atractor en el interior del primer cuadrante.

#### Guía Práctica de Exploración
1. **Intersección de las Nulclinas:** Las nulclinas lineales inclinadas dividen el cuadrante en sectores direccionales convergentes.
2. **Cuencas de Atracción:** Haga clic cerca de los ejes coordenados y observe la convergencia inexorable hacia el equilibrio de coexistencia estable $(x^*, y^*)$.
3. **Exclusión Competitiva:** Cambie los parámetros mediante *Parameter Studio* a $\alpha_{12} = 1.5$ y $\alpha_{21} = 1.3$ y haga clic en **Trazar Separatrices** para visualizar la cuenca dividida por una silla inestable.

#### Referencias Conceptuales
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction*. Springer-Verlag.
- Begon, M., Townsend, C. R., & Harper, J. L. (2006). *Ecology: From Individuals to Ecosystems*. Blackwell Publishing.

---

### 3. Modelo Neuronal de FitzHugh-Nagumo

#### Formulación Matemática y Parámetros
Reducción planar canónica del modelo biofísico de cuatro variables de Hodgkin-Huxley para la propagación de potenciales de acción en la membrana axonal:

$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}$$
$$\frac{dw}{dt} = \epsilon (v + a - b w)$$

- **Variables de Estado:**
  * $v(t)$: Potencial de membrana neuronal (variable rápida de activación).
  * $w(t)$: Variable de recuperación de conductancia iónica de potasio (variable lenta).
- **Parámetros Típicos:**
  * $a = 0.7, b = 0.8$: Parámetros de cinética de recuperación transmembrana.
  * $\epsilon = 0.08$: Separación de escalas temporales lenta/rápida ($\epsilon \ll 1$).
  * $I_{\text{ext}} = 0.5$: Corriente de estímulo eléctrico externo inyectada.
- **Dinámica Excitable:** La nulclina cúbica de $v$ combinada con la relajación lineal de $w$ produce oscilaciones por disparo (*spiking*) o excitabilidad umbral.

#### Guía Práctica de Exploración
1. **Equilibrio en Reposo ($I_{\text{ext}} = 0$):** Inspeccione el equilibrio único en la rama izquierda de la cúbica; observe que las pequeñas perturbaciones se amortiguan, mientras que las que superan la rodilla de la cúbica generan una amplia excursión antes de regresar.
2. **Ciclo Límite Autosostenido ($I_{\text{ext}} = 0.5$):** Observe la pérdida de estabilidad del punto de reposo mediante una **Bifurcación de Hopf**. Todas las órbitas son atraídas a un ciclo límite de relajación.
3. **Trayectorias Rápidas y Lentas:** Observe el paralelismo casi horizontal de las trayectorias fuera de la cúbica (fase rápida) frente a la adherencia lenta a lo largo de la cúbica (fase refractaria).

#### Referencias Conceptuales
- FitzHugh, R. (1961). *Impulses and physiological states in theoretical models of nerve membrane*. Biophysical Journal, 1(6), 445-466.
- Nagumo, J., Arimoto, S., & Yoshizawa, S. (1962). *An active pulse transmission line simulating nerve axon*. Proc. IRE, 50(10), 2061-2070.
- Izhikevich, E. M. (2007). *Dynamical Systems in Neuroscience*. MIT Press.

---

### 4. Epidemia SIR (Kermack-McKendrick)

#### Formulación Matemática y Parámetros
El modelo fundamental de la epidemiología teórica describe la transmisión de patógenos con inmunidad permanente tras la recuperación en una población homogénea constante ($S + I + R = 1$):

$$\frac{dS}{dt} = -\beta S I$$
$$\frac{dI}{dt} = \beta S I - \gamma I = I (\beta S - \gamma)$$

- **Variables de Estado:**
  * $S(t) \in [0, 1]$: Fracción de la población susceptible a la infección.
  * $I(t) \in [0, 1]$: Fracción de la población infectada y transmisora activa.
- **Parámetros Típicos:**
  * $\beta = 0.5$: Tasa efectiva de transmisión por contacto contagioso.
  * $\gamma = 0.2$: Tasa per cápita de recuperación infecciosa ($\gamma = 1/\tau_{\text{inf}}$).
- **Umbral Crítico y Reproducción Básica:**
  $$R_0 = \frac{\beta}{\gamma} = \frac{0.5}{0.2} = 2.5, \quad S_c = \frac{1}{R_0} = \frac{\gamma}{\beta} = 0.4$$

#### Guía Práctica de Exploración
1. **Nulclina Crítica Vertical:** Observe la nulclina vertical posicionada precisamente en $S = 0.4$.
2. **Pico Infeccioso:** Haga clic en una condición epidémica inicial con $S_0 > 0.4$ (ej.: $S_0 = 0.95, I_0 = 0.02$). La curva asciende hacia la izquierda hasta alcanzar tangencia horizontal en $S = 0.4$, el ápice exacto del contagio.
3. **Fin de la Epidemia sin Agotamiento Total:** Constate que la curva desciende asintóticamente hasta el eje horizontal $I = 0$ en un valor $S_\infty > 0$. La epidemia termina por la caída bajo la densidad crítica de contactos y no por el contagio de toda la población.

#### Referencias Conceptuales
- Kermack, W. O., & McKendrick, A. G. (1927). *A contribution to the mathematical theory of epidemics*. Proc. R. Soc. Lond. A, 115(772), 700-721.
- Brauer, F., & Castillo-Chavez, C. (2012). *Mathematical Models in Population Biology and Epidemiology*. Springer.

---

# II. Mecánica No Lineal & Oscilaciones Físicas

---

### 5. Oscilador de Van der Pol

#### Formulación Matemática y Parámetros
Desarrollado originalmente para circuitos eléctricos con triodos de vacío, el modelo exhibe amortiguamiento no lineal que actúa como sumidero de energía en amplitudes altas y como fuente amplificadora en amplitudes pequeñas:

$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = \mu (1 - x^2) y - x$$

- **Variables de Estado:**
  * $x(t)$: Posición o tensión eléctrica normalizada.
  * $y(t)$: Velocidad o derivada temporal $\dot{x}$.
- **Parámetros Típicos:**
  * $\mu = 1.0$: Coeficiente de amortiguamiento no lineal dependiente de la amplitud.
- **Fenomenología Geométrica:**
  * El punto de equilibrio en el origen $(0, 0)$ es un foco inestable.
  * Existe un **ciclo límite atractor estable** aislado en el plano que absorbe todas las soluciones no nulas.

#### Guía Práctica de Exploración
1. **Atracción Global:** Haga clic dentro del ciclo (ej.: $(0.1, 0.1)$) y fuera del ciclo (ej.: $(3.0, 3.0)$). Verifique que ambas espirales convergen asintóticamente hacia la misma curva cerrada invariante.
2. **Oscilaciones de Relajación:** Aumente $\mu$ a $3.0$ o $5.0$ en *Parameter Studio*. El ciclo pierde su simetría casi elíptica y desarrolla saltos ultrarrápidos alternados con deslizamientos lentos a lo largo de las ramas de $y = \frac{x - x^3/3}{\mu}$.

#### Referencias Conceptuales
- Van der Pol, B. (1926). *On relaxation-oscillations*. The London, Edinburgh, and Dublin Philosophical Magazine and Journal of Science, 2(11), 978-992.
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.

---

### 6. Péndulo Simple No Lineal Amortiguado

#### Formulación Matemática y Parámetros
Modela las oscilaciones mecánicas de una varilla rígida con una masa puntual en su extremo sin la aproximación lineal para ángulos pequeños ($\sin \theta \not\approx \theta$):

$$\frac{d\theta}{dt} = \omega$$
$$\frac{d\omega}{dt} = -\frac{g}{L} \sin(\theta) - \gamma \omega$$

- **Variables de Estado:**
  * $\theta(t)$: Posición angular de la varilla en radianes.
  * $\omega(t)$: Velocidad angular instantánea ($d\theta/dt$).
- **Parámetros Típicos:**
  * $\frac{g}{L} = 1.0$: Frecuencia natural característica normalizada.
  * $\gamma = 0.2$: Coeficiente de fricción viscosa del aire o pivote.
- **Estructura Topológica:**
  * Familia periódica de equilibrios estables en $(2k\pi, 0)$ (focos atractores estables — péndulo en reposo vertical hacia abajo).
  * Familia de puntos de silla en $((2k+1)\pi, 0)$ (varilla invertida hacia arriba inestable).

#### Guía Práctica de Exploración
1. **Separatrices Homoclínicas y Heteroclínicas:** Ajuste $\gamma = 0$ temporalmente y haga clic en **Trazar Separatrices** para ver la curva que divide el régimen de oscilación en vaivén del régimen de revoluciones completas continuas.
2. **Cuencas de Oscilación Amortiguada:** Con $\gamma = 0.2$, haga clic en velocidades angulares elevadas ($\omega_0 = 2.5$) y siga al péndulo completando varias rotaciones antes de ser capturado por el atractor local más cercano.

#### Referencias Conceptuales
- Marion, J. B., & Thornton, S. T. (2004). *Classical Dynamics of Particles and Systems*. Brooks/Cole.
- Hirsch, M. W., Smale, S., & Devaney, R. L. (2013). *Differential Equations, Dynamical Systems, and an Introduction to Chaos*. Academic Press.

---

# III. Finanzas, Clima & Dinámica No Lineal

---

### 7. Ciclo Económico No Lineal de Kaldor

#### Formulación Matemática y Parámetros
Modelo macroeconómico seminal que endogeniza los ciclos económicos (expansión y recesión) mediante una función de inversión no lineal (sigmoide) acoplada al stock de capital:

$$\frac{dY}{dt} = \alpha (\tanh(Y) - s Y - \gamma K)$$
$$\frac{dK}{dt} = s Y - \delta K$$

- **Variables de Estado:**
  * $Y(t)$: Renta nacional o producto (desviaciones respecto al equilibrio).
  * $K(t)$: Stock de capital acumulado.
- **Parámetros Típicos:**
  * $\alpha = 1.2$: Velocidad de ajuste del mercado de bienes.
  * $\gamma = 0.8$: Sensibilidad de la inversión al stock de capital.
  * $s = 0.3$: Propensión marginal a ahorrar.
  * $\delta = 0.1$: Tasa de depreciación del capital.
- **Fenomenología Geométrica:**
  * Presenta un ciclo límite atractor que representa las fluctuaciones económicas endógenas persistentes, surgiendo típicamente de una bifurcación de Hopf cuando los parámetros de ajuste económico cruzan umbrales críticos.

#### Guía Práctica de Exploración
1. **Atracción Cíclica:** Haga clic en cualquier punto inicial con capital o renta extremos (ej.: $Y = 3.0, K = -2.0$). Observe cómo la trayectoria espirala hacia una órbita cerrada bien definida, mostrando que tanto los auges irreales como las depresiones severas tienden a estabilizarse en el ciclo natural.
2. **Nulclina en S:** Observe la forma de "S" de la nulclina de $Y$ (derivada de $\tanh(Y)$). Es esta no linealidad geométrica la que impide que la economía repose en el centro y fuerza las oscilaciones continuas de relajación.

#### Referencias Conceptuales
- Kaldor, N. (1940). *A Model of the Trade Cycle*. The Economic Journal, 50(197), 78-92.
- Chang, W. W., & Smyth, D. J. (1971). *The existence and persistence of cycles in a non-linear model: Kaldor's 1940 model re-examined*. The Review of Economic Studies.

---

### 8. Circulación Termohalina de Stommel (Modelo de Dos Cajas)

#### Formulación Matemática y Parámetros
Un modelo fundamental en oceanografía física que describe la dinámica de intercambio de agua entre la región ecuatorial (cálida/salada) y la región polar (fría/dulce), demostrando la posibilidad de múltiples equilibrios climáticos globales:

$$\frac{dx}{dt} = \eta_1 - x - x|x - y|$$
$$\frac{dy}{dt} = \eta_2 - y - y|x - y|$$

- **Variables de Estado:**
  * $x(t)$: Diferencia de temperatura adimensional entre las cajas ecuatorial y polar.
  * $y(t)$: Diferencia de salinidad adimensional entre las cajas.
- **Parámetros Típicos:**
  * $\eta_1 = 3.0$: Forzamiento térmico superficial (radiación solar).
  * $\eta_2 = 1.2$: Forzamiento halino superficial (evaporación/precipitación).
- **Múltiples Equilibrios (Biestabilidad):**
  * El sistema puede admitir hasta tres puntos de equilibrio: dos regímenes estables (nodos) separados por una silla inestable.
  * Los nodos representan dos regímenes climáticos distintos: un flujo termohalino intenso (dominado por la temperatura) y un flujo inverso o lento (dominado por la salinidad).

#### Guía Práctica de Exploración
1. **Concurrencia de Cuencas:** Utilice **Trazar Separatrices** sobre el punto de silla central para visualizar la frontera exacta que divide el océano entre el estado de circulación térmica actual (aguas polares hundiéndose) y el estado invertido.
2. **Perturbación Climática:** Haga clic justo por encima y por debajo de la separatriz para ver cómo cambios muy sutiles en las condiciones iniciales (como un influjo abrupto de agua dulce) llevan al sistema hacia equilibrios climáticos completamente diferentes.

#### Referencias Conceptuales
- Stommel, H. (1961). *Thermohaline convection with two stable regimes of flow*. Tellus, 13(2), 224-230.
- Dijkstra, H. A. (2005). *Nonlinear Physical Oceanography*. Springer.
- Barbosa, J. R. R. (UFPR). *Mathematics & Climate* (referencia complementaria sobre circulación termohalina y el modelo de Stommel).

---

# IV. Fundamentos Matemáticos y Teoría Cualitativa

---

### 9. Sistema Lineal de Referencia y Clasificación Espectral

#### Formulación Matemática y Parámetros
El marco canónico de sistemas lineales invariantes en el tiempo con coeficientes matriciales constantes:

$$\begin{pmatrix} \dot{x} \\ \dot{y} \end{pmatrix} = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix}$$

$$\frac{dx}{dt} = a x + b y$$
$$\frac{dy}{dt} = c x + d y$$

- **Parámetros Típicos de Entrada:**
  * $a = 0.0, b = 1.0, c = -2.0, d = -0.5$.
- **Clasificación Espectral según Traza ($\tau$) y Determinante ($\Delta$):**
  * Ecuación característica: $\lambda^2 - \tau \lambda + \Delta = 0$, donde $\tau = a + d$ y $\Delta = ad - bc$.
  * Discriminante: $\Lambda = \tau^2 - 4\Delta$.
  * $\Delta < 0$: **Punto de Silla** (siempre inestable).
  * $\Delta > 0, \Lambda > 0$: **Nodo** (estable si $\tau < 0$, inestable si $\tau > 0$).
  * $\Delta > 0, \Lambda < 0$: **Foco / Espiral** (atractor si $\tau < 0$, repulsor si $\tau > 0$, **Centro** si $\tau = 0$).

#### Guía Práctica de Exploración
1. **Inspección de Valores Propios:** Utilice el botón **Inspeccionar Equilibrio** y haga clic en el origen para inspeccionar la matriz Jacobiana calculada, los valores propios $\lambda_1, \lambda_2$ y los vectores propios direccionales.
2. **Exploración en Parameter Studio:** Abra los *sliders* y varíe el coeficiente $d$ manteniendo los demás fijos. Observe la transición continua de foco estable $\to$ centro $\to$ foco inestable conforme la traza cruza cero.

#### Referencias Conceptuales
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos: With Applications to Physics, Biology, Chemistry, and Engineering*. CRC Press.
- Perko, L. (2001). *Differential Equations and Dynamical Systems* (3rd ed.). Springer-Verlag.

---

### 10. Dinámica No Lineal de Polking (Múltiples Equilibrios)

#### Formulación Matemática y Parámetros
El clásico sistema polinomial inmortalizado por John Polking en el PPLANE original de la Rice University, ideal para observar separatrices compitiendo por distintas cuencas de atracción:

$$\frac{dx}{dt} = x^2 - y^2$$
$$\frac{dy}{dt} = x(2 - y)$$

- **Variables de Estado:**
  * $x(t)$: Primera coordenada de fase.
  * $y(t)$: Segunda coordenada de fase.
- **Puntos de Equilibrio:**
  * $(0, 0)$: Punto crítico degenerado en el origen.
  * $(2, 2)$ y $(-2, 2)$: Puntos de silla simétricos con separatrices bien delineadas.
  * $(0, 2)$: Equilibrio con convergencia asintótica vertical.
- **Fenomenología:**
  * Presenta la coexistencia de 4 equilibrios en el plano, generando un rico mapa de separatrices donde trayectorias vecinas toman destinos diametralmente opuestos.

---

### 11. Dinámica del Amor (Romeo y Julieta)

#### Formulación Matemática y Parámetros
Un sistema lineal clásico introducido por Steven Strogatz con un toque de drama y humor para estudiar la estabilidad. El modelo describe la evolución del afecto mutuo entre dos amantes:

$$\frac{dR}{dt} = a R + b J$$
$$\frac{dJ}{dt} = c R + d J$$

- **Variables de Estado:**
  * $R(t)$: Sentimientos de Romeo (valores positivos = amor, negativos = aversión).
  * $J(t)$: Sentimientos de Julieta.
- **Parámetros Típicos (La Eterna Persecución):**
  * $a, d$: Parámetros de autoaceptación (ego o cautela).
  * $b, c$: Parámetros de reacción a los sentimientos de la pareja.
  * Con $a = 0, b = 1, c = -1, d = 0$: Romeo ama a Julieta más cuanto más ella huye, y Julieta pierde interés cuanto más se acerca Romeo.
- **Clasificación Dinámica:**
  * Esta configuración crea una matriz con traza nula y determinante positivo. Es un **Centro Puro**, garantizando que el romance sea cíclicamente trágico, sin alcanzar nunca un equilibrio estable o un colapso total.

#### Guía Práctica de Exploración
1. **El Ciclo Sin Fin:** Con la configuración predeterminada $(0, 1, -1, 0)$, haga clic en cualquier lugar del plano y observe cómo las órbitas forman elipses perfectas. La persecución es eterna.
2. **Amor Platónico y Apatía:** Abra el *Parameter Studio* y cambie ambas autoaceptaciones a valores ligeramente negativos (ej.: $a = -0.1$ y $d = -0.1$). Observe cómo el sistema se vuelve un foco atractor: tras algunos vaivenes amorosos, la pareja colapsa inevitablemente hacia el origen (apatía emocional mutua e irreversible).
3. **Cambie la Historia:** Invente nuevas personalidades. ¿Qué ocurre si ambos son amantes cautelosos ($a < 0, d < 0$) pero reaccionan positivamente entre sí ($b > 0, c > 0$)?

#### Referencias Conceptuales
- Strogatz, S. H. (1988). *Love affairs and differential equations*. Mathematics Magazine, 61(1), 35.
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.

---

### 12. Oscilador Químico Brusselator

#### Formulación Matemática y Parámetros
Un modelo clásico en físico-química desarrollado por la escuela de Bruselas (Prigogine y Lefever) para describir la cinética de una reacción autocatalítica teórica que exhibe oscilaciones sostenidas (ruptura de simetría temporal y estructuras disipativas):

$$\frac{dx}{dt} = A - (B + 1)x + x^2y$$
$$\frac{dy}{dt} = Bx - x^2y$$

- **Variables de Estado:**
  * $x(t), y(t)$: Concentraciones de los reactivos intermedios de la reacción química.
- **Parámetros Típicos:**
  * $A = 1.0$: Concentración constante del reactivo de entrada.
  * $B = 3.0$: Constante de velocidad asociada a la etapa autocatalítica.
- **Punto de Equilibrio Único y Bifurcación:**
  * El sistema admite un único equilibrio estacionario ubicado en $(x^*, y^*) = (A, B/A)$.
  * La estabilidad de este punto cambia drásticamente según los reactivos: es estable si $B < 1 + A^2$ y se vuelve inestable (sufriendo una **Bifurcación de Hopf Supercrítica**) cuando $B > 1 + A^2$.

#### Guía Práctica de Exploración
1. **Atracción Oscilatoria:** Con la configuración predeterminada ($A = 1, B = 3$), note que se cumple la condición de inestabilidad ($3 > 1 + 1^2 = 2$). Haga clic en el plano y observe cómo las concentraciones $x$ y $y$ son atraídas implacablemente hacia un ciclo límite en forma de gota.
2. **Ventana Temporal (Soluciones vs Tiempo):** Visualice los gráficos $x(t)$ e $y(t)$. Notará picos oscilatorios bien definidos, caracterizando la naturaleza de "reloj químico" del sistema de reacción-difusión.
3. **Transición de Fase:** En el *Parameter Studio*, mantenga $A = 1$ y reduzca $B$ lentamente a $1.5$. El ciclo límite desaparecerá y la reacción volverá a un flujo de concentración estable (foco atractor hacia $(1, 1.5)$).

#### Referencias Conceptuales
- Prigogine, I., & Lefever, R. (1968). *Symmetry breaking instabilities in dissipative systems. II*. The Journal of Chemical Physics, 48(4), 1695-1700.
- Nicolis, G., & Prigogine, I. (1977). *Self-Organization in Nonequilibrium Systems: From Dissipative Structures to Order through Fluctuations*. Wiley.
