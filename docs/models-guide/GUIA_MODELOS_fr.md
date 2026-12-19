# Guide Pédagogique des Modèles Dynamiques Bidimensionnels
#### Phase Plane Analyzer — Version 2.0

Ce guide rassemble le catalogue canonique des 13 systèmes d'équations différentielles ordinaires bidimensionnels ($2 \times 2$) implémentés dans **pplaneX (Phase Plane Analyzer)**, aligné sur les modèles prédéfinis de l'application.

### Créer Vos Propres Modèles (Syntaxe Mathématique)

Dans l'onglet **Mes Modèles** de la Galerie, vous pouvez définir vos propres systèmes d'EDO. Respectez les règles de syntaxe :

- **Multiplication Explicite :** `*` obligatoire (`2*x`, `x*(1-y)`).
- **Opérateurs :** `+`, `-`, `*`, `/`, `^`.
- **Fonctions :** `sin()`, `cos()`, `tan()`, `exp()`, `log()`, `ln()`, `log10()`, `sqrt()`, `abs()`.

**Exemple pratique de saisie :**
Pour saisir $x' = -y + x(1 - x^2 - y^2)$, tapez dans `dx/dt` :
`-y + x*(1 - x^2 - y^2)`

---

# I. Mécanique Non Linéaire, Champs Classiques & Oscillations

---

### 1. Pplane Classique (Polking)
$$\frac{dx}{dt} = 2x - y + 3(x^2 - y^2) + 2xy, \qquad \frac{dy}{dt} = x - 3y - 3(x^2 - y^2) + 3xy$$
- **Limites :** `[-2, 2, -2, 2]`, `t_max = 20`.
- **Références :** Polking & Arnold (2004), *Ordinary Differential Equations using MATLAB* ; Polking, Boggess & Arnold (2006).

---

### 2. Oscillateur de Van der Pol
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = \mu (1 - x^2) y - x$$
- **Paramètres :** $\mu = 1.0$. Cycle limite attractif stable.
- **Références :** Van der Pol (1926) ; Strogatz (2018).

---

### 3. Pendule Non Linéaire Amorti
$$\frac{d\theta}{dt} = \omega, \qquad \frac{d\omega}{dt} = -\frac{g}{L}\sin(\theta) - \gamma\omega$$
- **Paramètres :** $g/L = 1.0$, $\gamma = 0.2$.
- **Références :** Marion & Thornton (2004) ; Hirsch, Smale & Devaney (2013).

---

### 4. Oscillateur de Duffing (Autonome)
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = -\delta y - \beta x - \alpha x^3$$
- **Paramètres :** $\alpha = 1.0$, $\beta = -1.0$, $\delta = 0.2$ (`bounds = [-3, 3, -3, 3]`, `t_max = 40`).
- **Exploration :** Tracez les séparatrices depuis $(0, 0)$ pour observer la frontière des deux bassins.
- **Références :** Duffing, G. (1918), *Erzwungene Schwingungen bei veränderlicher Eigenfrequenz* ; Guckenheimer, J., & Holmes, P. (1983).

---

# II. Biomathématiques & Dynamique des Populations

---

### 5. Proie-Prédateur (Lotka-Volterra)
$$\frac{dx}{dt} = \alpha x - \beta x y, \qquad \frac{dy}{dt} = \delta x y - \gamma y$$
- **Paramètres :** $\alpha = 1.0, \beta = 0.5, \delta = 0.5, \gamma = 1.0$.
- **Références :** Lotka (1925) ; Volterra (1926) ; Murray (2002).

---

### 6. Compétition de Deux Espèces (Murray)
$$\frac{dx}{dt} = r_1 x \left(1 - \frac{x}{K_1} - \alpha_{12}\frac{y}{K_1}\right), \qquad \frac{dy}{dt} = r_2 y \left(1 - \frac{y}{K_2} - \alpha_{21}\frac{x}{K_2}\right)$$
- **Paramètres :** $r_1 = r_2 = 1.0, K_1 = K_2 = 3.0, \alpha_{12} = 0.5, \alpha_{21} = 0.7$.
- **Références :** Murray (2002) ; Begon, Townsend & Harper (2006).

---

### 7. Neurone de FitzHugh-Nagumo
$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}, \qquad \frac{dw}{dt} = \epsilon (v + a - b w)$$
- **Paramètres :** $a = 0.7, b = 0.8, \epsilon = 0.08, I_{\text{ext}} = 0.5$.
- **Références :** FitzHugh (1961) ; Nagumo et al. (1962) ; Izhikevich (2007).

---

### 8. Circulation Thermohaline de Stommel
$$\frac{dx}{dt} = \eta_1 - x - x|x - y|, \qquad \frac{dy}{dt} = \eta_2 - y - y|x - y|$$
- **Paramètres :** $\eta_1 = 3.0, \eta_2 = 1.2$.
- **Références :** Stommel (1961) ; Dijkstra (2005) ; Barbosa, J. R. R. (UFPR). *Mathematics & Climate* (référence complémentaire sur la circulation thermohaline et le modèle de Stommel).

---

# III. Finance, Épidémiologie & Théorie Qualitative

---

### 9. Cycle Économique Non Linéaire de Kaldor
$$\frac{dY}{dt} = \alpha (\tanh(Y) - s Y - \gamma K), \qquad \frac{dK}{dt} = s Y - \delta K$$
- **Paramètres :** $\alpha = 1.2, \gamma = 0.8, s = 0.3, \delta = 0.1$.
- **Références :** Kaldor (1940) ; Chang & Smyth (1971).

---

### 10. Épidémie SIR (Kermack-McKendrick)
$$\frac{dS}{dt} = -\beta S I, \qquad \frac{dI}{dt} = \beta S I - \gamma I$$
- **Paramètres :** $\beta = 0.5, \gamma = 0.2$ ($R_0 = 2.5, S_c = 0.4$).
- **Références :** Kermack & McKendrick (1927) ; Brauer & Castillo-Chavez (2012).

---

### 11. Polking : Équilibres Multiples
$$\frac{dx}{dt} = x^2 - y^2, \qquad \frac{dy}{dt} = x(2 - y)$$
- **Équilibres :** $(0,0)$, $(0,2)$, $(\pm 2, 2)$, `bounds = [-4, 4, -2, 5]`.
- **Référence :** Polking & Arnold (2004).

---

### 12. Systèmes Linéaires 2D (Strogatz)
$$\frac{dx}{dt} = ax + by, \qquad \frac{dy}{dt} = cx + dy$$
- **Classification :** Trace $\tau = a+d$, déterminant $\Delta = ad-bc$, discriminant $\Lambda = \tau^2 - 4\Delta$.
- **Références :** Strogatz (2018) ; Perko (2001).

---

### 13. Oscillateur Chimique Brusselator
$$\frac{dx}{dt} = A - (B + 1)x + x^2 y, \qquad \frac{dy}{dt} = Bx - x^2 y$$
- **Paramètres :** $A = 1.0, B = 3.0$ (bifurcation de Hopf en $B = 1 + A^2$).
- **Références :** Prigogine & Lefever (1968) ; Nicolis & Prigogine (1977).
