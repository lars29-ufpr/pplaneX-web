# Guida Didattica ai Modelli Dinamici Bidimensionali
#### Phase Plane Analyzer — Versione 2.0

Catalogo canonico dei 13 sistemi di EDO bidimensionali ($2 \times 2$) implementati in **pplaneX (Phase Plane Analyzer)**, allineato ai modelli predefiniti dell'applicazione.

### Sintassi Matematica
- Moltiplicazione esplicita `*` (`2*x`, `x*(1-y)`).
- Operatori `+`, `-`, `*`, `/`, `^`; funzioni `sin()`, `cos()`, `tan()`, `exp()`, `log()`, `ln()`, `log10()`, `sqrt()`, `abs()`.

**Esempio pratico:**
`-y + x*(1 - x^2 - y^2)`

---

# I. Meccanica Non Lineare, Campi Classici & Oscillazioni

### 1. Pplane Classico (Polking)
$$\frac{dx}{dt} = 2x - y + 3(x^2 - y^2) + 2xy, \qquad \frac{dy}{dt} = x - 3y - 3(x^2 - y^2) + 3xy$$
- Limiti: `[-2, 2, -2, 2]`, `t_max = 20`.
- Riferimenti: Polking & Arnold (2004); Polking, Boggess & Arnold (2006).

### 2. Oscillatore di Van der Pol
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = \mu(1-x^2)y - x$$
- $\mu = 1.0$. Riferimenti: Van der Pol (1926); Strogatz (2018).

### 3. Pendolo Non Lineare Smorzato
$$\frac{d\theta}{dt} = \omega, \qquad \frac{d\omega}{dt} = -\frac{g}{L}\sin(\theta) - \gamma\omega$$
- $g/L = 1.0, \gamma = 0.2$. Riferimenti: Marion & Thornton (2004); Hirsch, Smale & Devaney (2013).

### 4. Oscillatore di Duffing (Autonomo)
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = -\delta y - \beta x - \alpha x^3$$
- $\alpha = 1.0, \beta = -1.0, \delta = 0.2$ (`bounds = [-3, 3, -3, 3]`, `t_max = 40`).
- Riferimenti: Duffing, G. (1918); Guckenheimer, J., & Holmes, P. (1983).

---

# II. Biomatematica & Dinamica delle Popolazioni

### 5. Preda-Predatore (Lotka-Volterra)
$$\frac{dx}{dt} = \alpha x - \beta xy, \qquad \frac{dy}{dt} = \delta xy - \gamma y$$
- $\alpha = 1.0, \beta = 0.5, \delta = 0.5, \gamma = 1.0$. Riferimenti: Lotka (1925); Volterra (1926); Murray (2002).

### 6. Competizione tra Due Specie (Murray)
$$\frac{dx}{dt} = r_1 x\left(1 - \frac{x}{K_1} - \alpha_{12}\frac{y}{K_1}\right), \qquad \frac{dy}{dt} = r_2 y\left(1 - \frac{y}{K_2} - \alpha_{21}\frac{x}{K_2}\right)$$
- $r_1 = r_2 = 1.0, K_1 = K_2 = 3.0, \alpha_{12} = 0.5, \alpha_{21} = 0.7$. Riferimenti: Murray (2002); Begon et al. (2006).

### 7. Neurone di FitzHugh-Nagumo
$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}, \qquad \frac{dw}{dt} = \epsilon(v + a - bw)$$
- $a = 0.7, b = 0.8, \epsilon = 0.08, I_{\text{ext}} = 0.5$. Riferimenti: FitzHugh (1961); Nagumo et al. (1962); Izhikevich (2007).

### 8. Circolazione Termoalina di Stommel
$$\frac{dx}{dt} = \eta_1 - x - x|x - y|, \qquad \frac{dy}{dt} = \eta_2 - y - y|x - y|$$
- $\eta_1 = 3.0, \eta_2 = 1.2$.
- Riferimenti: Stommel (1961); Dijkstra (2005); Barbosa, J. R. R. (UFPR). *Mathematics & Climate*.

---

# III. Finanza, Epidemiologia & Teoria Qualitativa

### 9. Ciclo Economico Non Lineare di Kaldor
$$\frac{dY}{dt} = \alpha(\tanh(Y) - sY - \gamma K), \qquad \frac{dK}{dt} = sY - \delta K$$
- $\alpha = 1.2, \gamma = 0.8, s = 0.3, \delta = 0.1$. Riferimenti: Kaldor (1940); Chang & Smyth (1971).

### 10. Epidemia SIR (Kermack-McKendrick)
$$\frac{dS}{dt} = -\beta SI, \qquad \frac{dI}{dt} = \beta SI - \gamma I$$
- $\beta = 0.5, \gamma = 0.2$ ($R_0 = 2.5, S_c = 0.4$). Riferimenti: Kermack & McKendrick (1927); Brauer & Castillo-Chavez (2012).

### 11. Polking: Equilibri Multipli
$$\frac{dx}{dt} = x^2 - y^2, \qquad \frac{dy}{dt} = x(2 - y)$$
- `bounds = [-4, 4, -2, 5]`. Riferimento: Polking & Arnold (2004).

### 12. Sistemi Lineari 2D (Strogatz)
$$\frac{dx}{dt} = ax + by, \qquad \frac{dy}{dt} = cx + dy$$
- Riferimenti: Strogatz (2018); Perko (2001).

### 13. Oscillatore Chimico Brusselator
$$\frac{dx}{dt} = A - (B + 1)x + x^2y, \qquad \frac{dy}{dt} = Bx - x^2y$$
- $A = 1.0, B = 3.0$. Riferimenti: Prigogine & Lefever (1968); Nicolis & Prigogine (1977).
