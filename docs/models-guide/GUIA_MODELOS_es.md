# Guía Didáctica de Modelos Dinámicos Bidimensionales
#### Phase Plane Analyzer — Versión 2.0

Esta guía reúne el catálogo canónico de 13 sistemas de ecuaciones diferenciales ordinarias bidimensionales ($2 \times 2$) implementados en **pplaneX (Phase Plane Analyzer)**, alineado con los modelos predefinidos de la aplicación.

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

# I. Mecánica No Lineal, Campos Clásicos & Oscilaciones

---

### 1. Pplane Clásico (Polking)

#### Formulación Matemática y Parámetros
Sistema polinomial clásico de referencia asociado a la tradición de PPLANE:

$$\frac{dx}{dt} = 2x - y + 3(x^2 - y^2) + 2xy$$
$$\frac{dy}{dt} = x - 3y - 3(x^2 - y^2) + 3xy$$

- **Límites e Integración Predeterminados:** `[-2, 2, -2, 2]`, `t_max = 20`, sin parámetros libres.

#### Guía Práctica de Exploración
1. **Nulclinas y Equilibrios:** Active *Mostrar Isoclinas Nulas* y use *Localizar Equilibrios* para inspeccionar los puntos críticos en `[-2, 2]`.
2. **Separatrices:** Trace separatrices desde los puntos de silla para observar la partición del plano de fase.

#### Referencias Conceptuales
- Polking, J. C., & Arnold, D. (2004). *Ordinary Differential Equations using MATLAB* (3rd ed.). Pearson Prentice Hall.
- Polking, J., Boggess, A., & Arnold, D. (2006). *Differential Equations with Boundary Value Problems* (2nd ed.). Pearson Prentice Hall.

---

### 2. Oscilador de Van der Pol

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = \mu (1 - x^2) y - x$$

- **Parámetros Típicos:** $\mu = 1.0$.
- **Fenomenología Geométrica:** Origen $(0, 0)$ inestable y ciclo límite atractor estable.

#### Guía Práctica de Exploración
1. **Atracción Global:** Pruebe condiciones iniciales dentro y fuera del ciclo.
2. **Oscilaciones de Relajación:** Aumente $\mu$ a $3.0$ o $5.0$ en *Parameter Studio*.

#### Referencias Conceptuales
- Van der Pol, B. (1926). *On relaxation-oscillations*. Phil. Mag., 2(11), 978-992.
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.

---

### 3. Péndulo No Lineal con Fricción

#### Formulación Matemática y Parámetros
$$\frac{d\theta}{dt} = \omega$$
$$\frac{d\omega}{dt} = -\frac{g}{L}\sin(\theta) - \gamma\omega$$

- **Parámetros Típicos:** $\frac{g}{L} = 1.0$, $\gamma = 0.2$.
- **Estructura Topológica:** Equilibrios estables en $(2k\pi, 0)$ y sillas en $((2k+1)\pi, 0)$.

#### Guía Práctica de Exploración
1. **Separatrices:** Con $\gamma = 0$, compare oscilaciones y revoluciones completas.
2. **Cuencas Amortiguadas:** Pruebe $\omega_0 = 2.5$ con $\gamma = 0.2$.

#### Referencias Conceptuales
- Marion, J. B., & Thornton, S. T. (2004). *Classical Dynamics of Particles and Systems*. Brooks/Cole.
- Hirsch, M. W., Smale, S., & Devaney, R. L. (2013). *Differential Equations, Dynamical Systems, and an Introduction to Chaos*. Academic Press.

---

### 4. Oscilador de Duffing (Autónomo)

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = -\delta y - \beta x - \alpha x^3$$

- **Parámetros Típicos:** $\alpha = 1.0$, $\beta = -1.0$, $\delta = 0.2$ (`bounds = [-3, 3, -3, 3]`, `t_max = 40`).
- **Fenomenología:** Pozo doble simétrico con una silla en el origen y dos focos atractores.

#### Guía Práctica de Exploración
1. **Frontera de Cuencas:** Trace separatrices desde $(0, 0)$ para visualizar la separación entre los dos pozos.
2. **Sensibilidad a las Condiciones Iniciales:** Compare trayectorias vecinas cercanas a la variedad estable.

#### Referencias Conceptuales
- Duffing, G. (1918). *Erzwungene Schwingungen bei veränderlicher Eigenfrequenz*. Vieweg, Braunschweig.
- Guckenheimer, J., & Holmes, P. (1983). *Nonlinear Oscillations, Dynamical Systems, and Bifurcations of Vector Fields*. Springer-Verlag.

---

# II. Biomatemática & Dinámica Poblacional

---

### 5. Depredador-Presa (Lotka-Volterra)

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = \alpha x - \beta x y = x(\alpha - \beta y)$$
$$\frac{dy}{dt} = \delta x y - \gamma y = y(\delta x - \gamma)$$

- **Parámetros Típicos:** $\alpha = 1.0$, $\beta = 0.5$, $\delta = 0.5$, $\gamma = 1.0$.
- **Invariante:** $V(x, y) = \delta x - \gamma\ln(x) + \beta y - \alpha\ln(y)$.

#### Guía Práctica de Exploración
1. **Nulclinas Ortogonales:** $x=0$, $y=\alpha/\beta$, $y=0$, $x=\gamma/\delta$.
2. **Órbitas Cerradas y Serie Temporal:** Observe el desfase entre los picos de presas y depredadores.

#### Referencias Conceptuales
- Lotka, A. J. (1925). *Elements of Physical Biology*. Williams & Wilkins.
- Volterra, V. (1926). *Variazioni e fluttuazioni del numero d'individui in specie animali conviventi*. Mem. Accad. Lincei.
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction* (3rd ed.). Springer.

---

### 6. Competencia de Dos Especies (Murray)

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = r_1 x \left(1 - \frac{x}{K_1} - \alpha_{12}\frac{y}{K_1}\right)$$
$$\frac{dy}{dt} = r_2 y \left(1 - \frac{y}{K_2} - \alpha_{21}\frac{x}{K_2}\right)$$

- **Parámetros Típicos:** $r_1 = r_2 = 1.0$, $K_1 = K_2 = 3.0$, $\alpha_{12} = 0.5$, $\alpha_{21} = 0.7$.

#### Guía Práctica de Exploración
1. **Coexistencia vs. Exclusión:** Compare el nodo interior con $\alpha_{12} = 1.5, \alpha_{21} = 1.3$.

#### Referencias Conceptuales
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction*. Springer-Verlag.
- Begon, M., Townsend, C. R., & Harper, J. L. (2006). *Ecology: From Individuals to Ecosystems*. Blackwell.

---

### 7. Neurona de FitzHugh-Nagumo

#### Formulación Matemática y Parámetros
$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}$$
$$\frac{dw}{dt} = \epsilon (v + a - b w)$$

- **Parámetros Típicos:** $a = 0.7$, $b = 0.8$, $\epsilon = 0.08$, $I_{\text{ext}} = 0.5$.

#### Guía Práctica de Exploración
1. **Excitabilidad y Hopf:** Compare el reposo ($I_{\text{ext}}=0$) con el ciclo límite de relajación.

#### Referencias Conceptuales
- FitzHugh, R. (1961). *Biophysical Journal*, 1(6), 445-466.
- Nagumo, J., Arimoto, S., & Yoshizawa, S. (1962). *Proc. IRE*, 50(10), 2061-2070.
- Izhikevich, E. M. (2007). *Dynamical Systems in Neuroscience*. MIT Press.

---

### 8. Circulación Termohalina de Stommel

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = \eta_1 - x - x|x - y|$$
$$\frac{dy}{dt} = \eta_2 - y - y|x - y|$$

- **Parámetros Típicos:** $\eta_1 = 3.0$, $\eta_2 = 1.2$.
- **Biestabilidad:** Hasta tres equilibrios, con cuencas separadas por la silla central.

#### Guía Práctica de Exploración
1. **Separatrices y Perturbación:** Pruebe condiciones iniciales justo por encima y por debajo de la frontera climática.

#### Referencias Conceptuales
- Stommel, H. (1961). *Thermohaline convection with two stable regimes of flow*. Tellus, 13(2), 224-230.
- Dijkstra, H. A. (2005). *Nonlinear Physical Oceanography*. Springer.
- Barbosa, J. R. R. (UFPR). *Mathematics & Climate* (referencia complementaria sobre circulación termohalina y el modelo de Stommel).

---

# III. Finanzas, Epidemiología & Teoría Cualitativa

---

### 9. Ciclo Económico No Lineal de Kaldor

#### Formulación Matemática y Parámetros
$$\frac{dY}{dt} = \alpha (\tanh(Y) - s Y - \gamma K)$$
$$\frac{dK}{dt} = s Y - \delta K$$

- **Parámetros Típicos:** $\alpha = 1.2$, $\gamma = 0.8$, $s = 0.3$, $\delta = 0.1$.

#### Guía Práctica de Exploración
1. **Ciclo Endógeno:** Observe la convergencia hacia la órbita cerrada desde estados extremos.

#### Referencias Conceptuales
- Kaldor, N. (1940). *The Economic Journal*, 50(197), 78-92.
- Chang, W. W., & Smyth, D. J. (1971). *Review of Economic Studies*.

---

### 10. Epidemia SIR (Kermack-McKendrick)

#### Formulación Matemática y Parámetros
$$\frac{dS}{dt} = -\beta S I, \qquad \frac{dI}{dt} = \beta S I - \gamma I$$

- **Parámetros Típicos:** $\beta = 0.5$, $\gamma = 0.2$ ($R_0 = 2.5$, $S_c = 0.4$).

#### Guía Práctica de Exploración
1. **Pico y Umbral:** Inicie con $S_0 > 0.4$ y observe la tangencia en $S = 0.4$.

#### Referencias Conceptuales
- Kermack, W. O., & McKendrick, A. G. (1927). *Proc. R. Soc. Lond. A*, 115(772), 700-721.
- Brauer, F., & Castillo-Chavez, C. (2012). *Mathematical Models in Population Biology and Epidemiology*. Springer.

---

### 11. Polking: Múltiples Equilibrios

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = x^2 - y^2, \qquad \frac{dy}{dt} = x(2 - y)$$

- **Equilibrios y Fenomenología:** $(0,0)$, $(0,2)$ y sillas simétricas en $(\pm 2, 2)$, con `bounds = [-4, 4, -2, 5]`.

#### Referencias Conceptuales
- Polking, J. C., & Arnold, D. (2004). *Ordinary Differential Equations using MATLAB* (3rd ed.). Pearson Prentice Hall.

---

### 12. Sistemas Lineales 2D (Strogatz)

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = ax + by, \qquad \frac{dy}{dt} = cx + dy$$

- **Clasificación Espectral:** Traza $\tau = a+d$, determinante $\Delta = ad-bc$ y discriminante $\Lambda = \tau^2 - 4\Delta$.

#### Guía Práctica de Exploración
1. **Inspección Espectral:** Varíe $d$ en *Parameter Studio* y observe foco $\to$ centro $\to$ foco.

#### Referencias Conceptuales
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.
- Perko, L. (2001). *Differential Equations and Dynamical Systems* (3rd ed.). Springer.

---

### 13. Oscilador Químico Brusselator

#### Formulación Matemática y Parámetros
$$\frac{dx}{dt} = A - (B + 1)x + x^2 y, \qquad \frac{dy}{dt} = Bx - x^2 y$$

- **Parámetros Típicos:** $A = 1.0$, $B = 3.0$ (bifurcación de Hopf en $B = 1 + A^2$).

#### Guía Práctica de Exploración
1. **Reloj Químico:** Compare el ciclo límite en $B = 3.0$ con el foco estable en $B = 1.5$.

#### Referencias Conceptuales
- Prigogine, I., & Lefever, R. (1968). *J. Chem. Phys.*, 48(4), 1695-1700.
- Nicolis, G., & Prigogine, I. (1977). *Self-Organization in Nonequilibrium Systems*. Wiley.
