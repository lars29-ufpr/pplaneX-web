# Didaktischer Leitfaden für Zweidimensionale Dynamische Modelle
#### Phase Plane Analyzer — Version 1.4

Dieser Leitfaden bündelt den kanonischen Katalog zweidimensionaler ($2 \times 2$) Systeme gewöhnlicher Differentialgleichungen, die in **pplaneX (Phase Plane Analyzer)** implementiert sind. Jedes Modell enthält seine mathematische Formulierung, einen praktischen Leitfaden zur Erkundung in der Phasenebene sowie klassische konzeptionelle Referenzen.

### Eigene Modelle Erstellen (Mathematische Syntax)

Über den Reiter **Meine Modelle** in der Galerie können Sie eigene Systeme gewöhnlicher Differentialgleichungen (DGL) definieren. pplaneX verwendet einen strengen mathematischen Parser; beachten Sie daher unbedingt die folgenden Syntaxregeln:

- **Explizite Multiplikation (Sehr Wichtig!):** Anders als auf dem Papier verlangt der Computer für jede Multiplikation das Sternchen `*`.
  * [Falsch]: `2x` oder `x(1-y)`
  * [Richtig]: `2*x` oder `x*(1-y)`
- **Grundoperatoren:**
  * `+` (Addition), `-` (Subtraktion)
  * `*` (Multiplikation), `/` (Division)
  * `^` (Potenz, z. B.: `x^2`)
- **Unterstützte Funktionen:**
  * **Trigonometrisch:** `sin()`, `cos()`, `tan()`
  * **Exponential- und Logarithmusfunktionen:** `exp()` (Basis *e*), `log()` oder `ln()` (natürlicher Logarithmus), `log10()` (Basis 10)
  * **Weitere:** `sqrt()` (Quadratwurzel), `abs()` (Betrag)

**Praktisches Eingabebeispiel:**
Um das System $x' = -y + x(1 - x^2 - y^2)$ einzugeben, tragen Sie im Feld `dx/dt` ein:
`-y + x*(1 - x^2 - y^2)`

---

# I. Biomathematik & Populationsdynamik

---

### 1. Räuber-Beute-Modell (Lotka-Volterra)

#### Mathematische Formulierung und Parameter
Das klassische Lotka-Volterra-Modell beschreibt die Räuber-Beute-Wechselwirkung zwischen zwei Arten in einer homogenen Umgebung ohne Kapazitätsgrenze für die Beute:

$$\frac{dx}{dt} = \alpha x - \beta x y = x(\alpha - \beta y)$$
$$\frac{dy}{dt} = \delta x y - \gamma y = y(\delta x - \gamma)$$

- **Zustandsvariablen:**
  * $x(t) \ge 0$: Populationsdichte der Beute.
  * $y(t) \ge 0$: Populationsdichte der Räuber.
- **Typische Parameter:**
  * $\alpha = 1.0$: Intrinsische Wachstumsrate der Beute ohne Räuber.
  * $\beta = 0.5$: Prädationsrate (Fang- und Konsumhäufigkeit).
  * $\delta = 0.5$: Biologische Umwandlungseffizienz gefressener Beute in neue Räuber.
  * $\gamma = 1.0$: Pro-Kopf-Mortalitätsrate der Räuber.
- **Gleichgewichtspunkte und Invariante:**
  * $(0, 0)$: Instabiler Sattelpunkt.
  * $(x^*, y^*) = \left(\frac{\gamma}{\delta}, \frac{\alpha}{\beta}\right) = (2.0, 2.0)$: Linear neutrales, konservatives Zentrum.
  * Erhaltene erste Integralgröße: $V(x, y) = \delta x - \gamma \ln(x) + \beta y - \alpha \ln(y) = \text{konstant}$.

#### Praktischer Leitfaden zur Erkundung
1. **Nullklinen:** Beachten Sie die orthogonalen Nullklinen: $\frac{dx}{dt} = 0 \implies x = 0$ oder $y = 2.0$; $\frac{dy}{dt} = 0 \implies y = 0$ oder $x = 2.0$.
2. **Geschlossene Orbits:** Klicken Sie auf Anfangsbedingungen in verschiedenen Abständen zu $(2.0, 2.0)$ (z. B.: $(2.5, 2.0)$, $(3.5, 2.0)$, $(5.0, 2.0)$). Alle Lösungen bilden geschlossene Zyklen, die durch die Erhaltungsgröße $V(x, y)$ bestimmt sind.
3. **Zeitreihe:** Öffnen Sie das Fenster *Lösungen vs. Zeit* und beobachten Sie die klassische Viertelperioden-Phasenverschiebung zwischen Beute- und Räubermaximum.

#### Konzeptionelle Referenzen
- Lotka, A. J. (1925). *Elements of Physical Biology*. Williams & Wilkins, Baltimore.
- Volterra, V. (1926). *Variazioni e fluttuazioni del numero d'individui in specie animali conviventi*. Mem. Accad. Lincei, 2, 31-113.
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction* (3rd ed.). Springer.

---

### 2. Konkurrenz zwischen Zwei Arten (Murray)

#### Mathematische Formulierung und Parameter
Beschreibt die Dynamik zweier biologischer Arten, die um dieselben Nischen oder Ressourcen konkurrieren, mit logistischem Wachstum für beide:

$$\frac{dx}{dt} = r_1 x \left(1 - \frac{x}{K_1} - \alpha_{12} \frac{y}{K_1}\right)$$
$$\frac{dy}{dt} = r_2 y \left(1 - \frac{y}{K_2} - \alpha_{21} \frac{x}{K_2}\right)$$

- **Zustandsvariablen:**
  * $x(t) \ge 0$: Dichte der Konkurrenzart 1.
  * $y(t) \ge 0$: Dichte der Konkurrenzart 2.
- **Typische Parameter:**
  * $r_1 = 1.0, r_2 = 1.0$: Intrinsische Pro-Kopf-Wachstumsraten.
  * $K_1 = 3.0, K_2 = 3.0$: Individuelle Kapazitätsgrenzen des Habitats.
  * $\alpha_{12} = 0.5, \alpha_{21} = 0.7$: Wechselseitige interspezifische Hemmkoeffizienten.
- **Phänomenologie:**
  * Für $\alpha_{12} < 1$ und $\alpha_{21} < 1$ besitzt das System eine **stabile Koexistenz** an einem anziehenden Knoten im Inneren des ersten Quadranten.

#### Praktischer Leitfaden zur Erkundung
1. **Schnittpunkt der Nullklinen:** Die geneigten linearen Nullklinen teilen den Quadranten in konvergente Richtungssektoren.
2. **Einzugsbereiche:** Klicken Sie nahe der Koordinatenachsen und beobachten Sie die Konvergenz zum stabilen Koexistenzgleichgewicht $(x^*, y^*)$.
3. **Konkurrenzausschluss:** Ändern Sie die Parameter im *Parameter Studio* auf $\alpha_{12} = 1.5$ und $\alpha_{21} = 1.3$ und klicken Sie auf **Separatrizen zeichnen**, um die durch einen instabilen Sattel geteilte Beckenstruktur zu sehen.

#### Konzeptionelle Referenzen
- Murray, J. D. (2002). *Mathematical Biology: I. An Introduction*. Springer-Verlag.
- Begon, M., Townsend, C. R., & Harper, J. L. (2006). *Ecology: From Individuals to Ecosystems*. Blackwell Publishing.

---

### 3. Neuronales Modell nach FitzHugh-Nagumo

#### Mathematische Formulierung und Parameter
Kanonische planare Reduktion des vierdimensionalen Hodgkin-Huxley-Modells für die Ausbreitung von Aktionspotenzialen an der Axonmembran:

$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}$$
$$\frac{dw}{dt} = \epsilon (v + a - b w)$$

- **Zustandsvariablen:**
  * $v(t)$: Neuronales Membranpotenzial (schnelle Aktivierungsvariable).
  * $w(t)$: Erholungsvariable der Kalium-Ionenleitfähigkeit (langsame Variable).
- **Typische Parameter:**
  * $a = 0.7, b = 0.8$: Kinetikparameter der Transmembranerholung.
  * $\epsilon = 0.08$: Trennung langsamer und schneller Zeitskalen ($\epsilon \ll 1$).
  * $I_{\text{ext}} = 0.5$: Eingeprägter externer Reizstrom.
- **Erregbare Dynamik:** Die kubische Nullkline von $v$ zusammen mit der linearen Relaxation von $w$ erzeugt Spiking-Oszillationen oder Schwellwert-Erregbarkeit.

#### Praktischer Leitfaden zur Erkundung
1. **Ruhegleichgewicht ($I_{\text{ext}} = 0$):** Untersuchen Sie das eindeutige Gleichgewicht auf dem linken Ast der Kubik; kleine Störungen klingen ab, während Störungen über das Knie hinaus einen großen Ausschlag erzeugen.
2. **Selbstunterhaltender Grenzzyklus ($I_{\text{ext}} = 0.5$):** Beobachten Sie den Stabilitätsverlust über eine **Hopf-Bifurkation**. Alle Orbits werden von einem Relaxationsgrenzzyklus angezogen.
3. **Schnelle und Langsame Trajektorien:** Vergleichen Sie den fast horizontalen Verlauf abseits der Kubik (schnelle Phase) mit dem langsamen Gleiten entlang der Kubik (Refraktärphase).

#### Konzeptionelle Referenzen
- FitzHugh, R. (1961). *Impulses and physiological states in theoretical models of nerve membrane*. Biophysical Journal, 1(6), 445-466.
- Nagumo, J., Arimoto, S., & Yoshizawa, S. (1962). *An active pulse transmission line simulating nerve axon*. Proc. IRE, 50(10), 2061-2070.
- Izhikevich, E. M. (2007). *Dynamical Systems in Neuroscience*. MIT Press.

---

### 4. SIR-Epidemie (Kermack-McKendrick)

#### Mathematische Formulierung und Parameter
Das Grundmodell der theoretischen Epidemiologie beschreibt die Übertragung von Erregern mit dauerhafter Immunität in einer konstanten homogenen Population ($S + I + R = 1$):

$$\frac{dS}{dt} = -\beta S I$$
$$\frac{dI}{dt} = \beta S I - \gamma I = I (\beta S - \gamma)$$

- **Zustandsvariablen:**
  * $S(t) \in [0, 1]$: Anteil der infektionsanfälligen Bevölkerung.
  * $I(t) \in [0, 1]$: Anteil der aktiv infektiösen Bevölkerung.
- **Typische Parameter:**
  * $\beta = 0.5$: Effektive Übertragungsrate pro ansteckendem Kontakt.
  * $\gamma = 0.2$: Pro-Kopf-Genesungsrate ($\gamma = 1/\tau_{\text{inf}}$).
- **Kritischer Schwellenwert und Basisreproduktionszahl:**
  $$R_0 = \frac{\beta}{\gamma} = \frac{0.5}{0.2} = 2.5, \quad S_c = \frac{1}{R_0} = \frac{\gamma}{\beta} = 0.4$$

#### Praktischer Leitfaden zur Erkundung
1. **Kritische Vertikale Nullkline:** Beobachten Sie die vertikale Nullkline exakt bei $S = 0.4$.
2. **Infektionsspitze:** Klicken Sie auf einen Anfangszustand mit $S_0 > 0.4$ (z. B.: $S_0 = 0.95, I_0 = 0.02$). Die Kurve steigt nach links an, bis sie bei $S = 0.4$ horizontal tangiert.
3. **Ende der Epidemie ohne Totaldurchseuchung:** Die Kurve fällt asymptotisch auf $I = 0$ bei einem Wert $S_\infty > 0$ ab, da die Kontaktdichte unter den kritischen Wert sinkt.

#### Konzeptionelle Referenzen
- Kermack, W. O., & McKendrick, A. G. (1927). *A contribution to the mathematical theory of epidemics*. Proc. R. Soc. Lond. A, 115(772), 700-721.
- Brauer, F., & Castillo-Chavez, C. (2012). *Mathematical Models in Population Biology and Epidemiology*. Springer.

---

# II. Nichtlineare Mechanik & Physikalische Oszillationen

---

### 5. Van-der-Pol-Oszillator

#### Mathematische Formulierung und Parameter
Ursprünglich für Röhrenkreise entwickelt, zeigt das Modell eine nichtlineare Dämpfung, die bei großen Amplituden Energie abführt und bei kleinen Amplituden verstärkt:

$$\frac{dx}{dt} = y$$
$$\frac{dy}{dt} = \mu (1 - x^2) y - x$$

- **Zustandsvariablen:**
  * $x(t)$: Normierte Position oder elektrische Spannung.
  * $y(t)$: Geschwindigkeit oder Zeitableitung $\dot{x}$.
- **Typische Parameter:**
  * $\mu = 1.0$: Amplitudenabhängiger nichtlinearer Dämpfungskoeffizient.
- **Geometrische Phänomenologie:**
  * Der Gleichgewichtspunkt im Ursprung $(0, 0)$ ist ein instabiler Fokus.
  * Es existiert ein isolierter, **stabiler anziehender Grenzzyklus**, der alle nichttrivialen Lösungen aufnimmt.

#### Praktischer Leitfaden zur Erkundung
1. **Globale Anziehung:** Klicken Sie innerhalb (z. B.: $(0.1, 0.1)$) und außerhalb (z. B.: $(3.0, 3.0)$) des Zyklus. Beide Spiralen konvergieren asymptotisch gegen dieselbe geschlossene Kurve.
2. **Relaxationsoszillationen:** Erhöhen Sie $\mu$ im *Parameter Studio* auf $3.0$ oder $5.0$. Der Zyklus entwickelt ultraschnelle Sprünge im Wechsel mit langsamen Gleitphasen entlang der Äste von $y = \frac{x - x^3/3}{\mu}$.

#### Konzeptionelle Referenzen
- Van der Pol, B. (1926). *On relaxation-oscillations*. The London, Edinburgh, and Dublin Philosophical Magazine and Journal of Science, 2(11), 978-992.
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.

---

### 6. Gedämpftes Nichtlineares Pendel

#### Mathematische Formulierung und Parameter
Modelliert die mechanischen Schwingungen eines starren Stabes mit Punktmasse ohne Kleinwinkelnäherung ($\sin \theta \not\approx \theta$):

$$\frac{d\theta}{dt} = \omega$$
$$\frac{d\omega}{dt} = -\frac{g}{L} \sin(\theta) - \gamma \omega$$

- **Zustandsvariablen:**
  * $\theta(t)$: Winkelposition des Stabes im Bogenmaß.
  * $\omega(t)$: Momentane Winkelgeschwindigkeit ($d\theta/dt$).
- **Typische Parameter:**
  * $\frac{g}{L} = 1.0$: Normierte charakteristische Eigenfrequenz.
  * $\gamma = 0.2$: Viskoser Reibungskoeffizient von Luft oder Lager.
- **Topologische Struktur:**
  * Periodische Familie stabiler Gleichgewichte bei $(2k\pi, 0)$ (stabile anziehende Foki — hängendes Pendel).
  * Familie von Sattelpunkten bei $((2k+1)\pi, 0)$ (instabile invertierte Lage).

#### Praktischer Leitfaden zur Erkundung
1. **Homokline und Heterokline Separatrizen:** Setzen Sie vorübergehend $\gamma = 0$ und klicken Sie auf **Separatrizen zeichnen**, um Pendelschwingungen von durchlaufenden Rotationen zu trennen.
2. **Becken Gedämpfter Schwingungen:** Mit $\gamma = 0.2$ und hoher Winkelgeschwindigkeit (z. B.: $\omega_0 = 2.5$) verfolgen Sie mehrere Umdrehungen vor dem Einfang durch den nächsten Attraktor.

#### Konzeptionelle Referenzen
- Marion, J. B., & Thornton, S. T. (2004). *Classical Dynamics of Particles and Systems*. Brooks/Cole.
- Hirsch, M. W., Smale, S., & Devaney, R. L. (2013). *Differential Equations, Dynamical Systems, and an Introduction to Chaos*. Academic Press.

---

# III. Finanzen, Klima & Nichtlineare Dynamik

---

### 7. Nichtlinearer Konjunkturzyklus nach Kaldor

#### Mathematische Formulierung und Parameter
Grundlegendes makroökonomisches Modell, das Konjunkturzyklen über eine nichtlineare (sigmoide) Investitionsfunktion gekoppelt mit dem Kapitalstock endogenisiert:

$$\frac{dY}{dt} = \alpha (\tanh(Y) - s Y - \gamma K)$$
$$\frac{dK}{dt} = s Y - \delta K$$

- **Zustandsvariablen:**
  * $Y(t)$: Volkseinkommen oder Output (Abweichungen vom Gleichgewicht).
  * $K(t)$: Akkumulierter Kapitalstock.
- **Typische Parameter:**
  * $\alpha = 1.2$: Anpassungsgeschwindigkeit des Gütermarktes.
  * $\gamma = 0.8$: Investitionssensitivität gegenüber dem Kapitalstock.
  * $s = 0.3$: Marginale Sparquote.
  * $\delta = 0.1$: Kapitalabschreibungsrate.
- **Geometrische Phänomenologie:**
  * Zeigt einen anziehenden Grenzzyklus für anhaltende endogene Konjunkturschwankungen, typischerweise aus einer Hopf-Bifurkation hervorgehend.

#### Praktischer Leitfaden zur Erkundung
1. **Zyklische Anziehung:** Klicken Sie auf extreme Anfangswerte (z. B.: $Y = 3.0, K = -2.0$) und beobachten Sie die Spirale in die geschlossene Bahn.
2. **S-Förmige Nullkline:** Die S-Form der $Y$-Nullkline (aus $\tanh(Y)$) verhindert ein Verharren im Zentrum und erzwingt Relaxationsoszillationen.

#### Konzeptionelle Referenzen
- Kaldor, N. (1940). *A Model of the Trade Cycle*. The Economic Journal, 50(197), 78-92.
- Chang, W. W., & Smyth, D. J. (1971). *The existence and persistence of cycles in a non-linear model: Kaldor's 1940 model re-examined*. The Review of Economic Studies.

---

### 8. Thermohaline Zirkulation nach Stommel (Zwei-Box-Modell)

#### Mathematische Formulierung und Parameter
Ein grundlegendes Modell der physikalischen Ozeanographie, das den Wasseraustausch zwischen äquatorialer (warm/salzhaltig) und polarer Region (kalt/süß) beschreibt und multiple globale Klimagleichgewichte zeigt:

$$\frac{dx}{dt} = \eta_1 - x - x|x - y|$$
$$\frac{dy}{dt} = \eta_2 - y - y|x - y|$$

- **Zustandsvariablen:**
  * $x(t)$: Dimensionslose Temperaturdifferenz zwischen äquatorialer und polarer Box.
  * $y(t)$: Dimensionslose Salzgehaltsdifferenz zwischen den Boxen.
- **Typische Parameter:**
  * $\eta_1 = 3.0$: Thermischer Oberflächenantrieb (Sonneneinstrahlung).
  * $\eta_2 = 1.2$: Haliner Oberflächenantrieb (Verdunstung/Niederschlag).
- **Multiple Gleichgewichte (Bistabilität):**
  * Das System kann bis zu drei Gleichgewichtspunkte zulassen: zwei stabile Regime (Knoten), getrennt durch einen instabilen Sattel.
  * Die Knoten repräsentieren zwei Klimazustände: eine starke thermisch getriebene Zirkulation und einen schwachen oder umgekehrten salzgehaltsgetriebenen Fluss.

#### Praktischer Leitfaden zur Erkundung
1. **Konkurrierende Becken:** Nutzen Sie **Separatrizen zeichnen** am zentralen Sattelpunkt, um die Trennlinie zwischen aktueller und invertierter Zirkulation sichtbar zu machen.
2. **Klimastörung:** Klicken Sie knapp ober- und unterhalb der Separatrize, um zu sehen, wie kleinste Änderungen (z. B. ein plötzlicher Süßwasserzufluss) zu völlig anderen Klimagleichgewichten führen.

#### Konzeptionelle Referenzen
- Stommel, H. (1961). *Thermohaline convection with two stable regimes of flow*. Tellus, 13(2), 224-230.
- Dijkstra, H. A. (2005). *Nonlinear Physical Oceanography*. Springer.
- Barbosa, J. R. R. (UFPR). *Mathematics & Climate* (ergänzende Literatur zur thermohalinen Zirkulation und zum Stommel-Modell).

---

# IV. Mathematische Grundlagen und Qualitative Theorie

---

### 9. Lineares Referenzsystem und Spektrale Klassifikation

#### Mathematische Formulierung und Parameter
Der kanonische Rahmen für zeitinvariante lineare Systeme mit konstanten Matrixkoeffizienten:

$$\begin{pmatrix} \dot{x} \\ \dot{y} \end{pmatrix} = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix}$$

$$\frac{dx}{dt} = a x + b y$$
$$\frac{dy}{dt} = c x + d y$$

- **Typische Eingabeparameter:**
  * $a = 0.0, b = 1.0, c = -2.0, d = -0.5$.
- **Spektrale Klassifikation nach Spur ($\tau$) und Determinante ($\Delta$):**
  * Charakteristische Gleichung: $\lambda^2 - \tau \lambda + \Delta = 0$ mit $\tau = a + d$ und $\Delta = ad - bc$.
  * Diskriminante: $\Lambda = \tau^2 - 4\Delta$.
  * $\Delta < 0$: **Sattelpunkt** (stets instabil).
  * $\Delta > 0, \Lambda > 0$: **Knoten** (stabil für $\tau < 0$, instabil für $\tau > 0$).
  * $\Delta > 0, \Lambda < 0$: **Fokus / Spirale** (Attraktor für $\tau < 0$, Repeller für $\tau > 0$, **Zentrum** für $\tau = 0$).

#### Praktischer Leitfaden zur Erkundung
1. **Eigenwertinspektion:** Nutzen Sie **Gleichgewicht untersuchen** im Ursprung, um Jacobi-Matrix, Eigenwerte $\lambda_1, \lambda_2$ und Eigenvektoren zu prüfen.
2. **Erkundung im Parameter Studio:** Variieren Sie $d$ bei festen übrigen Parametern und verfolgen Sie den Übergang stabiler Fokus $\to$ Zentrum $\to$ instabiler Fokus.

#### Konzeptionelle Referenzen
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos: With Applications to Physics, Biology, Chemistry, and Engineering*. CRC Press.
- Perko, L. (2001). *Differential Equations and Dynamical Systems* (3rd ed.). Springer-Verlag.

---

### 10. Nichtlineare Dynamik nach Polking (Multiple Gleichgewichte)

#### Mathematische Formulierung und Parameter
Das klassische Polynomsystem aus dem ursprünglichen PPLANE der Rice University, ideal für konkurrierende Separatrizen und Einzugsbereiche:

$$\frac{dx}{dt} = x^2 - y^2$$
$$\frac{dy}{dt} = x(2 - y)$$

- **Zustandsvariablen:**
  * $x(t)$: Erste Phasenkoordinate.
  * $y(t)$: Zweite Phasenkoordinate.
- **Gleichgewichtspunkte:**
  * $(0, 0)$: Degenerierter kritischer Punkt im Ursprung.
  * $(2, 2)$ und $(-2, 2)$: Symmetrische Sattelpunkte mit klaren Separatrizen.
  * $(0, 2)$: Gleichgewicht mit vertikaler asymptotischer Konvergenz.
- **Phänomenologie:**
  * Koexistenz von 4 Gleichgewichten in der Ebene mit stark kontrastierenden Trajektorienverläufen.

---

### 11. Liebesdynamik (Romeo und Julia)

#### Mathematische Formulierung und Parameter
Ein klassisches lineares System von Steven Strogatz zur Veranschaulichung von Stabilität anhand wechselseitiger Zuneigung:

$$\frac{dR}{dt} = a R + b J$$
$$\frac{dJ}{dt} = c R + d J$$

- **Zustandsvariablen:**
  * $R(t)$: Gefühle von Romeo (positiv = Liebe, negativ = Abneigung).
  * $J(t)$: Gefühle von Julia.
- **Typische Parameter (Die Ewige Jagd):**
  * $a, d$: Selbstakzeptanzparameter (Ego oder Vorsicht).
  * $b, c$: Reaktionsparameter auf die Gefühle des Partners.
  * Mit $a = 0, b = 1, c = -1, d = 0$: Je mehr Julia flieht, desto stärker liebt Romeo sie, und umgekehrt.
- **Dynamische Klassifikation:**
  * Spur null und positive Determinante ergeben ein **Reines Zentrum** mit zyklischer Dynamik.

#### Praktischer Leitfaden zur Erkundung
1. **Der Endlose Zyklus:** Bei $(0, 1, -1, 0)$ entstehen perfekte Ellipsen.
2. **Platonische Liebe und Apathie:** Mit leicht negativen Werten (z. B.: $a = -0.1, d = -0.1$) entsteht ein anziehender Fokus zum Ursprung.
3. **Geschichte Ändern:** Was passiert bei vorsichtigen Partnern ($a < 0, d < 0$) mit positiver Kopplung ($b > 0, c > 0$)?

#### Konzeptionelle Referenzen
- Strogatz, S. H. (1988). *Love affairs and differential equations*. Mathematics Magazine, 61(1), 35.
- Strogatz, S. H. (2018). *Nonlinear Dynamics and Chaos* (2nd ed.). CRC Press.

---

### 12. Chemischer Oszillator (Brusselator)

#### Mathematische Formulierung und Parameter
Klassisches Modell der physikalischen Chemie (Prigogine und Lefever) für eine autokatalytische Reaktion mit anhaltenden Oszillationen (dissipative Strukturen):

$$\frac{dx}{dt} = A - (B + 1)x + x^2y$$
$$\frac{dy}{dt} = Bx - x^2y$$

- **Zustandsvariablen:**
  * $x(t), y(t)$: Konzentrationen der Zwischenprodukte.
- **Typische Parameter:**
  * $A = 1.0$: Konstante Eingangskonzentration.
  * $B = 3.0$: Geschwindigkeitskonstante des autokatalytischen Schritts.
- **Eindeutiges Gleichgewicht und Bifurkation:**
  * Stationärer Punkt bei $(x^*, y^*) = (A, B/A)$: stabil für $B < 1 + A^2$, instabil über eine **superkritische Hopf-Bifurkation** für $B > 1 + A^2$.

#### Praktischer Leitfaden zur Erkundung
1. **Oszillatorische Anziehung:** Bei $A = 1, B = 3$ gilt $3 > 1 + 1^2 = 2$; Trajektorien streben einem tropfenförmigen Grenzzyklus zu.
2. **Zeitfenster (Lösungen vs. Zeit):** Zeigt klare Spitzen im Sinne einer „chemischen Uhr“.
3. **Phasenübergang:** Wird $B$ im *Parameter Studio* auf $1.5$ gesenkt, verschwindet der Grenzzyklus zugunsten eines stabilen Fokus bei $(1, 1.5)$.

#### Konzeptionelle Referenzen
- Prigogine, I., & Lefever, R. (1968). *Symmetry breaking instabilities in dissipative systems. II*. The Journal of Chemical Physics, 48(4), 1695-1700.
- Nicolis, G., & Prigogine, I. (1977). *Self-Organization in Nonequilibrium Systems: From Dissipative Structures to Order through Fluctuations*. Wiley.
