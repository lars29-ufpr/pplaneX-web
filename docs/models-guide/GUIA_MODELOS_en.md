# Educational Guide to Two-Dimensional Dynamical Models
#### Phase Plane Analyzer — Version 2.0

This guide gathers the canonical catalog of 13 two-dimensional ($2 \times 2$) ordinary differential equation systems implemented in **pplaneX (Phase Plane Analyzer)**, aligned with the application's preset models.

### Creating Your Own Models (Mathematical Syntax)

When using the **My Models** tab in the Gallery, you can define your own systems of Ordinary Differential Equations (ODEs). pplaneX uses a strict mathematical parser, so it is essential to follow the syntax rules below:

- **Explicit Multiplication (Very Important!):** Unlike mathematical writing on paper, the computer requires the asterisk `*` for any multiplication.
  * [Incorrect]: `2x` or `x(1-y)`
  * [Correct]: `2*x` or `x*(1-y)`
- **Basic Operators:**
  * `+` (addition), `-` (subtraction)
  * `*` (multiplication), `/` (division)
  * `^` (power, e.g., `x^2`)
- **Supported Functions:**
  * **Trigonometric:** `sin()`, `cos()`, `tan()`
  * **Exponential and Logarithmic:** `exp()` (base *e*), `log()` or `ln()` (natural logarithm), `log10()` (base 10)
  * **Other:** `sqrt()` (square root), `abs()` (absolute value)

**Practical typing example:**
To enter the system $x' = -y + x(1 - x^2 - y^2)$, you should type in the `dx/dt` field:
`-y + x*(1 - x^2 - y^2)`

---

# I. Non-Linear Mechanics, Classical Fields & Oscillations

---

### 1. Classic Pplane (Polking)

#### Mathematical Formulation and Parameters
Classic reference polynomial system associated with the PPLANE tradition:

$$\frac{dx}{dt} = 2x - y + 3(x^2 - y^2) + 2xy$$
$$\frac{dy}{dt} = x - 3y - 3(x^2 - y^2) + 3xy$$

- **Default Bounds and Integration:** `[-2, 2, -2, 2]`, `t_max = 20`, no free parameters.

#### Practical Exploration Guide
1. **Nullclines and Equilibria:** Enable *Show Nullclines* and use *Locate Equilibria* to inspect critical points in `[-2, 2]`.
2. **Separatrices:** Plot separatrices from saddle points to observe the partition of the phase plane.

#### Conceptual References
- Polking, J. C., & Arnold, D. (2004). *Ordinary Differential Equations using MATLAB* (3rd ed.). Pearson Prentice Hall.
- Polking, J., Boggess, A., & Arnold, D. (2006). *Differential Equations with Boundary Value Problems* (2nd ed.). Pearson Prentice Hall.

---

### 2. Van der Pol Oscillator

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = \mu (1 - x^2) y - x$$

- **Typical Parameters:** $\mu = 1.0$.
- **Geometric Phenomenology:** Unstable origin $(0, 0)$ and stable attracting limit cycle.

#### Practical Exploration Guide
1. **Global Attraction:** Test initial conditions inside and outside the cycle.
2. **Relaxation Oscillations:** Increase $\mu$ to $3.0$ or $5.0$ in *Parameter Studio*.

#### Conceptual References
- Van der Pol, B. (1926). *On relaxation-oscillations*. Phil. Mag., 2(11), 978-992.
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.

---

### 3. Damped Non-Linear Pendulum

#### Mathematical Formulation and Parameters
$$\frac{d\theta}{dt} = \omega$$
$$\frac{d\omega}{dt} = -\frac{g}{L}\sin(\theta) - \gamma\omega$$

- **Typical Parameters:** $\frac{g}{L} = 1.0$, $\gamma = 0.2$.
- **Topological Structure:** Stable equilibria at $(2k\pi, 0)$ and saddles at $((2k+1)\pi, 0)$.

#### Practical Exploration Guide
1. **Separatrices:** With $\gamma = 0$, compare oscillations and full revolutions.
2. **Damped Basins:** Test $\omega_0 = 2.5$ with $\gamma = 0.2$.

#### Conceptual References
- Marion, J. B., & Thornton, S. T. (2004). *Classical Dynamics of Particles and Systems*. Brooks/Cole.
- Hirsch, M. W., Smale, S., & Devaney, R. L. (2013). *Differential Equations, Dynamical Systems, and an Introduction to Chaos*. Academic Press.

---

### 4. Autonomous Duffing Oscillator

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = -\delta y - \beta x - \alpha x^3$$

- **Typical Parameters:** $\alpha = 1.0$, $\beta = -1.0$, $\delta = 0.2$ (`bounds = [-3, 3, -3, 3]`, `t_max = 40`).
- **Phenomenology:** Symmetric double well with a saddle at the origin and two attracting foci.

#### Practical Exploration Guide
1. **Basin Boundary:** Plot separatrices from $(0, 0)$ to visualize the boundary between the two wells.
2. **Sensitivity to Initial Conditions:** Compare nearby trajectories close to the stable manifold.

#### Conceptual References
- Duffing, G. (1918). *Erzwungene Schwingungen bei veränderlicher Eigenfrequenz*. Vieweg, Braunschweig.
- Guckenheimer, J., & Holmes, P. (1983). *Nonlinear Oscillations, Dynamical Systems, and Bifurcations of Vector Fields*. Springer-Verlag.

---

# II. Biomathematics & Population Dynamics

---

### 5. Predator-Prey (Lotka-Volterra)

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = \alpha x - \beta x y = x(\alpha - \beta y)$$
$$\frac{dy}{dt} = \delta x y - \gamma y = y(\delta x - \gamma)$$

- **Typical Parameters:** $\alpha = 1.0$, $\beta = 0.5$, $\delta = 0.5$, $\gamma = 1.0$.
- **Invariant:** $V(x, y) = \delta x - \gamma\ln(x) + \beta y - \alpha\ln(y)$.

#### Practical Exploration Guide
1. **Orthogonal Nullclines:** $x=0$, $y=\alpha/\beta$, $y=0$, $x=\gamma/\delta$.
2. **Closed Orbits and Time Series:** Observe the phase lag between prey and predator peaks.

#### Conceptual References
- Lotka, A. J. (1925). *Elements of Physical Biology*. Williams & Wilkins.
- Volterra, V. (1926). *Variazioni e fluttuazioni del numero d'individui in specie animali conviventi*. Mem. Accad. Lincei.
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction* (3rd ed.). Springer.

---

### 6. Two-Species Competition (Murray)

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = r_1 x \left(1 - \frac{x}{K_1} - \alpha_{12}\frac{y}{K_1}\right)$$
$$\frac{dy}{dt} = r_2 y \left(1 - \frac{y}{K_2} - \alpha_{21}\frac{x}{K_2}\right)$$

- **Typical Parameters:** $r_1 = 1.0$, $r_2 = 1.0$, $K_1 = 3.0$, $K_2 = 3.0$, $\alpha_{12} = 0.5$, $\alpha_{21} = 0.7$.

#### Practical Exploration Guide
1. **Coexistence vs. Exclusion:** Compare the interior node with $\alpha_{12} = 1.5, \alpha_{21} = 1.3$.

#### Conceptual References
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction*. Springer-Verlag.
- Begon, M., Townsend, C. R., & Harper, J. L. (2006). *Ecology: From Individuals to Ecosystems*. Blackwell.

---

### 7. FitzHugh-Nagumo Neuron

#### Mathematical Formulation and Parameters
$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}$$
$$\frac{dw}{dt} = \epsilon (v + a - b w)$$

- **Typical Parameters:** $a = 0.7$, $b = 0.8$, $\epsilon = 0.08$, $I_{\text{ext}} = 0.5$.

#### Practical Exploration Guide
1. **Excitability and Hopf:** Compare resting equilibrium ($I_{\text{ext}}=0$) with the relaxation limit cycle.

#### Conceptual References
- FitzHugh, R. (1961). *Biophysical Journal*, 1(6), 445-466.
- Nagumo, J., Arimoto, S., & Yoshizawa, S. (1962). *Proc. IRE*, 50(10), 2061-2070.
- Izhikevich, E. M. (2007). *Dynamical Systems in Neuroscience*. MIT Press.

---

### 8. Stommel's Thermohaline Circulation

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = \eta_1 - x - x|x - y|$$
$$\frac{dy}{dt} = \eta_2 - y - y|x - y|$$

- **Typical Parameters:** $\eta_1 = 3.0$, $\eta_2 = 1.2$.
- **Bistability:** Up to three equilibria, with basins separated by the central saddle.

#### Practical Exploration Guide
1. **Separatrices and Perturbation:** Test initial conditions just above and below the climate boundary.

#### Conceptual References
- Stommel, H. (1961). *Thermohaline convection with two stable regimes of flow*. Tellus, 13(2), 224-230.
- Dijkstra, H. A. (2005). *Nonlinear Physical Oceanography*. Springer.
- Barbosa, J. R. R. (UFPR). *Mathematics & Climate* (complementary reference on thermohaline circulation and the Stommel model).

---

# III. Finance, Epidemiology & Qualitative Theory

---

### 9. Kaldor's Non-Linear Business Cycle

#### Mathematical Formulation and Parameters
$$\frac{dY}{dt} = \alpha (\tanh(Y) - s Y - \gamma K)$$
$$\frac{dK}{dt} = s Y - \delta K$$

- **Typical Parameters:** $\alpha = 1.2$, $\gamma = 0.8$, $s = 0.3$, $\delta = 0.1$.

#### Practical Exploration Guide
1. **Endogenous Cycle:** Observe convergence to the closed orbit from extreme states.

#### Conceptual References
- Kaldor, N. (1940). *The Economic Journal*, 50(197), 78-92.
- Chang, W. W., & Smyth, D. J. (1971). *Review of Economic Studies*.

---

### 10. SIR Epidemic (Kermack-McKendrick)

#### Mathematical Formulation and Parameters
$$\frac{dS}{dt} = -\beta S I, \qquad \frac{dI}{dt} = \beta S I - \gamma I$$

- **Typical Parameters:** $\beta = 0.5$, $\gamma = 0.2$ ($R_0 = 2.5$, $S_c = 0.4$).

#### Practical Exploration Guide
1. **Peak and Threshold:** Start with $S_0 > 0.4$ and observe tangency at $S = 0.4$.

#### Conceptual References
- Kermack, W. O., & McKendrick, A. G. (1927). *Proc. R. Soc. Lond. A*, 115(772), 700-721.
- Brauer, F., & Castillo-Chavez, C. (2012). *Mathematical Models in Population Biology and Epidemiology*. Springer.

---

### 11. Polking: Multiple Equilibria

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = x^2 - y^2, \qquad \frac{dy}{dt} = x(2 - y)$$

- **Equilibria and Phenomenology:** $(0,0)$, $(0,2)$, and symmetric saddles at $(\pm 2, 2)$, with `bounds = [-4, 4, -2, 5]`.

#### Conceptual References
- Polking, J. C., & Arnold, D. (2004). *Ordinary Differential Equations using MATLAB* (3rd ed.). Pearson Prentice Hall.

---

### 12. Linear Systems 2D (Strogatz)

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = ax + by, \qquad \frac{dy}{dt} = cx + dy$$

- **Spectral Classification:** Trace $\tau = a+d$, determinant $\Delta = ad-bc$, and discriminant $\Lambda = \tau^2 - 4\Delta$.

#### Practical Exploration Guide
1. **Spectral Inspection:** Vary $d$ in *Parameter Studio* and observe focus $\to$ center $\to$ focus.

#### Conceptual References
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.
- Perko, L. (2001). *Differential Equations and Dynamical Systems* (3rd ed.). Springer.

---

### 13. Brusselator Chemical Oscillator

#### Mathematical Formulation and Parameters
$$\frac{dx}{dt} = A - (B + 1)x + x^2 y, \qquad \frac{dy}{dt} = Bx - x^2 y$$

- **Typical Parameters:** $A = 1.0$, $B = 3.0$ (Hopf bifurcation at $B = 1 + A^2$).

#### Practical Exploration Guide
1. **Chemical Clock:** Compare the limit cycle at $B = 3.0$ with the stable focus at $B = 1.5$.

#### Conceptual References
- Prigogine, I., & Lefever, R. (1968). *J. Chem. Phys.*, 48(4), 1695-1700.
- Nicolis, G., & Prigogine, I. (1977). *Self-Organization in Nonequilibrium Systems*. Wiley.
