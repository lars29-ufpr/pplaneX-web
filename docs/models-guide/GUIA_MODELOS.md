# Guia Didático de Modelos Dinâmicos Bidimensionais
#### Phase Plane Analyzer — Versão 2.0

Este guia reúne o catálogo canônico de 13 sistemas de equações diferenciais ordinárias bidimensionais ($2 \times 2$) implementados no **pplaneX (Phase Plane Analyzer)**, alinhado aos modelos pré-definidos da aplicação.

### Criando Seus Próprios Modelos (Sintaxe Matemática)

Ao utilizar a aba **Meus Modelos** na Galeria, você pode definir seus próprios sistemas de Equações Diferenciais Ordinárias (EDOs). O pplaneX utiliza um avaliador matemático rigoroso; portanto, é fundamental seguir as regras de sintaxe abaixo:

- **Multiplicação Explícita (Muito Importante!):** Diferente da escrita matemática no papel, o computador exige o asterisco `*` para qualquer multiplicação.
  * [Incorreto]: `2x` ou `x(1-y)`
  * [Correto]: `2*x` ou `x*(1-y)`
- **Operadores Básicos:**
  * `+` (soma), `-` (subtração)
  * `*` (multiplicação), `/` (divisão)
  * `^` (potência, ex.: `x^2`)
- **Funções Suportadas:**
  * **Trigonométricas:** `sin()`, `cos()`, `tan()`
  * **Exponenciais e Logarítmicas:** `exp()` (base *e*), `log()` ou `ln()` (logaritmo natural), `log10()` (base 10)
  * **Outras:** `sqrt()` (raiz quadrada), `abs()` (valor absoluto)

**Exemplo prático de digitação:**
Para inserir o sistema $x' = -y + x(1 - x^2 - y^2)$, você deve digitar no campo `dx/dt`:
`-y + x*(1 - x^2 - y^2)`

---

# I. Mecânica Não Linear, Campos Clássicos & Oscilações

---

### 1. Pplane Clássico (Polking)

#### Formulação Matemática e Parâmetros
Sistema polinomial clássico de referência associado à tradição do PPLANE:

$$\frac{dx}{dt} = 2x - y + 3(x^2 - y^2) + 2xy$$
$$\frac{dy}{dt} = x - 3y - 3(x^2 - y^2) + 3xy$$

- **Limites e Integração Padrão:** `[-2, 2, -2, 2]`, `t_max = 20`, sem parâmetros livres.

#### Roteiro Prático de Exploração
1. **Nulclinas e Equilíbrios:** Ative *Exibir Isóclinas Nulas* e use *Localizar Equilíbrios* para inspecionar os pontos críticos na janela `[-2, 2]`.
2. **Separatrizes:** Trace separatrizes a partir das selas para observar a divisão do plano de fase.

#### Referências Conceituais
- Polking, J. C., & Arnold, D. (2004). *Ordinary Differential Equations using MATLAB* (3rd ed.). Pearson Prentice Hall.
- Polking, J., Boggess, A., & Arnold, D. (2006). *Differential Equations with Boundary Value Problems* (2nd ed.). Pearson Prentice Hall.

---

### 2. Oscilador de Van der Pol

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = \mu (1 - x^2) y - x$$

- **Parâmetros Típicos:** $\mu = 1.0$.
- **Fenomenologia Geométrica:** Origem $(0, 0)$ instável e ciclo-limite atrator estável.

#### Roteiro Prático de Exploração
1. **Atração Global:** Teste condições iniciais internas e externas ao ciclo.
2. **Oscilações de Relaxamento:** Aumente $\mu$ para $3.0$ ou $5.0$ no *Estúdio de Parâmetros*.

#### Referências Conceituais
- Van der Pol, B. (1926). *On relaxation-oscillations*. Phil. Mag., 2(11), 978-992.
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.

---

### 3. Pêndulo Não Linear com Atrito

#### Formulação Matemática e Parâmetros
$$\frac{d\theta}{dt} = \omega$$
$$\frac{d\omega}{dt} = -\frac{g}{L}\sin(\theta) - \gamma\omega$$

- **Parâmetros Típicos:** $\frac{g}{L} = 1.0$, $\gamma = 0.2$.
- **Estrutura Topológica:** Equilíbrios estáveis em $(2k\pi, 0)$ e selas em $((2k+1)\pi, 0)$.

#### Roteiro Prático de Exploração
1. **Separatrizes:** Com $\gamma = 0$, compare oscilações e revoluções completas.
2. **Bacias Amortecidas:** Teste $\omega_0 = 2.5$ com $\gamma = 0.2$.

#### Referências Conceituais
- Marion, J. B., & Thornton, S. T. (2004). *Classical Dynamics of Particles and Systems*. Brooks/Cole.
- Hirsch, M. W., Smale, S., & Devaney, R. L. (2013). *Differential Equations, Dynamical Systems, and an Introduction to Chaos*. Academic Press.

---

### 4. Oscilador de Duffing (Autônomo)

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = -\delta y - \beta x - \alpha x^3$$

- **Parâmetros Típicos:** $\alpha = 1.0$, $\beta = -1.0$, $\delta = 0.2$ (`bounds = [-3, 3, -3, 3]`, `t_max = 40`).
- **Fenomenologia:** Poço duplo simétrico com sela na origem e dois focos atratores.

#### Roteiro Prático de Exploração
1. **Fronteira de Bacias:** Trace separatrizes a partir de $(0, 0)$ para visualizar a separação entre os dois poços.
2. **Sensibilidade às Condições Iniciais:** Compare trajetórias vizinhas próximas à variedade estável.

#### Referências Conceituais
- Duffing, G. (1918). *Erzwungene Schwingungen bei veränderlicher Eigenfrequenz*. Vieweg, Braunschweig.
- Guckenheimer, J., & Holmes, P. (1983). *Nonlinear Oscillations, Dynamical Systems, and Bifurcations of Vector Fields*. Springer-Verlag.

---

# II. Biomatemática & Dinâmica Populacional

---

### 5. Predador-Presa (Lotka-Volterra)

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = \alpha x - \beta x y = x(\alpha - \beta y)$$
$$\frac{dy}{dt} = \delta x y - \gamma y = y(\delta x - \gamma)$$

- **Parâmetros Típicos:** $\alpha = 1.0$, $\beta = 0.5$, $\delta = 0.5$, $\gamma = 1.0$.
- **Invariante:** $V(x, y) = \delta x - \gamma\ln(x) + \beta y - \alpha\ln(y)$.

#### Roteiro Prático de Exploração
1. **Nulclinas Ortogonais:** $x=0$, $y=\alpha/\beta$, $y=0$, $x=\gamma/\delta$.
2. **Órbitas Fechadas e Série Temporal:** Observe o descompasso de fase entre presas e predadores.

#### Referências Conceituais
- Lotka, A. J. (1925). *Elements of Physical Biology*. Williams & Wilkins.
- Volterra, V. (1926). *Variazioni e fluttuazioni del numero d'individui in specie animali conviventi*. Mem. Accad. Lincei.
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction* (3rd ed.). Springer.

---

### 6. Competição de Duas Espécies (Murray)

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = r_1 x \left(1 - \frac{x}{K_1} - \alpha_{12}\frac{y}{K_1}\right)$$
$$\frac{dy}{dt} = r_2 y \left(1 - \frac{y}{K_2} - \alpha_{21}\frac{x}{K_2}\right)$$

- **Parâmetros Típicos:** $r_1 = r_2 = 1.0$, $K_1 = K_2 = 3.0$, $\alpha_{12} = 0.5$, $\alpha_{21} = 0.7$.

#### Roteiro Prático de Exploração
1. **Coexistência vs. Exclusão:** Compare o nó interior com o cenário $\alpha_{12} = 1.5, \alpha_{21} = 1.3$.

#### Referências Conceituais
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction*. Springer-Verlag.
- Begon, M., Townsend, C. R., & Harper, J. L. (2006). *Ecology: From Individuals to Ecosystems*. Blackwell.

---

### 7. Neurônio de FitzHugh-Nagumo

#### Formulação Matemática e Parâmetros
$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}$$
$$\frac{dw}{dt} = \epsilon (v + a - b w)$$

- **Parâmetros Típicos:** $a = 0.7$, $b = 0.8$, $\epsilon = 0.08$, $I_{\text{ext}} = 0.5$.

#### Roteiro Prático de Exploração
1. **Excitabilidade e Hopf:** Compare o repouso ($I_{\text{ext}}=0$) com o ciclo-limite de relaxamento.

#### Referências Conceituais
- FitzHugh, R. (1961). *Biophysical Journal*, 1(6), 445-466.
- Nagumo, J., Arimoto, S., & Yoshizawa, S. (1962). *Proc. IRE*, 50(10), 2061-2070.
- Izhikevich, E. M. (2007). *Dynamical Systems in Neuroscience*. MIT Press.

---

### 8. Circulação Termoalina de Stommel

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = \eta_1 - x - x|x - y|$$
$$\frac{dy}{dt} = \eta_2 - y - y|x - y|$$

- **Parâmetros Típicos:** $\eta_1 = 3.0$, $\eta_2 = 1.2$.
- **Biestabilidade:** Até três equilíbrios, com bacias separadas pela sela central.

#### Roteiro Prático de Exploração
1. **Separatrizes e Perturbação:** Teste condições logo acima e abaixo da fronteira climática.

#### Referências Conceituais
- Stommel, H. (1961). *Thermohaline convection with two stable regimes of flow*. Tellus, 13(2), 224-230.
- Dijkstra, H. A. (2005). *Nonlinear Physical Oceanography*. Springer.
- Barbosa, J. R. R. (UFPR). *Mathematics & Climate* (material complementar sobre circulação termohalina e modelo de Stommel).

---

# III. Finanças, Epidemiologia & Teoria Qualitativa

---

### 9. Ciclo Econômico Não Linear de Kaldor

#### Formulação Matemática e Parâmetros
$$\frac{dY}{dt} = \alpha (\tanh(Y) - s Y - \gamma K)$$
$$\frac{dK}{dt} = s Y - \delta K$$

- **Parâmetros Típicos:** $\alpha = 1.2$, $\gamma = 0.8$, $s = 0.3$, $\delta = 0.1$.

#### Roteiro Prático de Exploração
1. **Ciclo Endógeno:** Observe a convergência para a órbita fechada a partir de estados extremos.

#### Referências Conceituais
- Kaldor, N. (1940). *The Economic Journal*, 50(197), 78-92.
- Chang, W. W., & Smyth, D. J. (1971). *Review of Economic Studies*.

---

### 10. Epidemia SIR (Kermack-McKendrick)

#### Formulação Matemática e Parâmetros
$$\frac{dS}{dt} = -\beta S I, \qquad \frac{dI}{dt} = \beta S I - \gamma I$$

- **Parâmetros Típicos:** $\beta = 0.5$, $\gamma = 0.2$ ($R_0 = 2.5$, $S_c = 0.4$).

#### Roteiro Prático de Exploração
1. **Pico e Limiar:** Inicie com $S_0 > 0.4$ e acompanhe a tangência em $S = 0.4$.

#### Referências Conceituais
- Kermack, W. O., & McKendrick, A. G. (1927). *Proc. R. Soc. Lond. A*, 115(772), 700-721.
- Brauer, F., & Castillo-Chavez, C. (2012). *Mathematical Models in Population Biology and Epidemiology*. Springer.

---

### 11. Polking: Múltiplos Equilíbrios

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = x^2 - y^2, \qquad \frac{dy}{dt} = x(2 - y)$$

- **Equilíbrios e Fenomenologia:** $(0,0)$, $(0,2)$ e selas simétricas em $(\pm 2, 2)$, com `bounds = [-4, 4, -2, 5]`.

#### Referências Conceituais
- Polking, J. C., & Arnold, D. (2004). *Ordinary Differential Equations using MATLAB* (3rd ed.). Pearson Prentice Hall.

---

### 12. Sistemas Lineares 2D (Strogatz)

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = ax + by, \qquad \frac{dy}{dt} = cx + dy$$

- **Classificação Espectral:** Traço $\tau = a+d$, determinante $\Delta = ad-bc$ e discriminante $\Lambda = \tau^2 - 4\Delta$.

#### Roteiro Prático de Exploração
1. **Inspeção Espectral:** Varie $d$ no *Estúdio de Parâmetros* e acompanhe foco $\to$ centro $\to$ foco.

#### Referências Conceituais
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.
- Perko, L. (2001). *Differential Equations and Dynamical Systems* (3rd ed.). Springer.

---

### 13. Oscilador Químico Brusselator

#### Formulação Matemática e Parâmetros
$$\frac{dx}{dt} = A - (B + 1)x + x^2 y, \qquad \frac{dy}{dt} = Bx - x^2 y$$

- **Parâmetros Típicos:** $A = 1.0$, $B = 3.0$ (bifurcação de Hopf em $B = 1 + A^2$).

#### Roteiro Prático de Exploração
1. **Relógio Químico:** Compare o ciclo-limite em $B = 3.0$ com o foco estável em $B = 1.5$.

#### Referências Conceituais
- Prigogine, I., & Lefever, R. (1968). *J. Chem. Phys.*, 48(4), 1695-1700.
- Nicolis, G., & Prigogine, I. (1977). *Self-Organization in Nonequilibrium Systems*. Wiley.
