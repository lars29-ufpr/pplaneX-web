# 2次元力学モデル教育ガイド
#### Phase Plane Analyzer — バージョン 2.0

**pplaneX（Phase Plane Analyzer）** に実装された 13 個の 2次元（$2 \times 2$）常微分方程式系の標準カタログです。

### 数式構文
- 明示的な乗算 `*`（`2*x`、`x*(1-y)`）。
- 演算子 `+`、`-`、`*`、`/`、`^`；関数 `sin()`、`cos()`、`tan()`、`exp()`、`log()`、`ln()`、`log10()`、`sqrt()`、`abs()`。

**入力例：**
`-y + x*(1 - x^2 - y^2)`

---

# I. 非線形力学・古典場・振動

### 1. 古典 Pplane（Polking）
$$\frac{dx}{dt} = 2x - y + 3(x^2 - y^2) + 2xy, \qquad \frac{dy}{dt} = x - 3y - 3(x^2 - y^2) + 3xy$$
- 範囲：`[-2, 2, -2, 2]`、`t_max = 20`。文献：Polking & Arnold (2004); Polking, Boggess & Arnold (2006)。

### 2. ファン・デル・ポール振動子
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = \mu(1-x^2)y - x$$
- $\mu = 1.0$。文献：Van der Pol (1926); Strogatz (2018)。

### 3. 減衰非線形振り子
$$\frac{d\theta}{dt} = \omega, \qquad \frac{d\omega}{dt} = -\frac{g}{L}\sin(\theta) - \gamma\omega$$
- $g/L = 1.0, \gamma = 0.2$。文献：Marion & Thornton (2004); Hirsch, Smale & Devaney (2013)。

### 4. 自律ダフィング振動子
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = -\delta y - \beta x - \alpha x^3$$
- $\alpha = 1.0, \beta = -1.0, \delta = 0.2$（`bounds = [-3, 3, -3, 3]`、`t_max = 40`）。
- 文献：Duffing, G. (1918); Guckenheimer, J., & Holmes, P. (1983)。

---

# II. 数理生物学・個体群動態

### 5. 捕食者-被食者（ロトカ・ヴォルテラ）
$$\frac{dx}{dt} = \alpha x - \beta xy, \qquad \frac{dy}{dt} = \delta xy - \gamma y$$
- $\alpha = 1.0, \beta = 0.5, \delta = 0.5, \gamma = 1.0$。文献：Lotka (1925); Volterra (1926); Murray (2002)。

### 6. 2種競争モデル（マレー）
$$\frac{dx}{dt} = r_1 x\left(1 - \frac{x}{K_1} - \alpha_{12}\frac{y}{K_1}\right), \qquad \frac{dy}{dt} = r_2 y\left(1 - \frac{y}{K_2} - \alpha_{21}\frac{x}{K_2}\right)$$
- $r_1 = r_2 = 1.0, K_1 = K_2 = 3.0, \alpha_{12} = 0.5, \alpha_{21} = 0.7$。文献：Murray (2002); Begon et al. (2006)。

### 7. フィッツヒュー・南雲ニューロン
$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}, \qquad \frac{dw}{dt} = \epsilon(v + a - bw)$$
- $a = 0.7, b = 0.8, \epsilon = 0.08, I_{\text{ext}} = 0.5$。文献：FitzHugh (1961); Nagumo et al. (1962); Izhikevich (2007)。

### 8. ストメル熱塩循環モデル
$$\frac{dx}{dt} = \eta_1 - x - x|x - y|, \qquad \frac{dy}{dt} = \eta_2 - y - y|x - y|$$
- $\eta_1 = 3.0, \eta_2 = 1.2$。
- 文献：Stommel (1961); Dijkstra (2005); Barbosa, J. R. R. (UFPR). *Mathematics & Climate*。

---

# III. 金融・疫学・定性理論

### 9. カルドア非線形景気循環
$$\frac{dY}{dt} = \alpha(\tanh(Y) - sY - \gamma K), \qquad \frac{dK}{dt} = sY - \delta K$$
- $\alpha = 1.2, \gamma = 0.8, s = 0.3, \delta = 0.1$。文献：Kaldor (1940); Chang & Smyth (1971)。

### 10. SIR感染症（カーマック・マッケンドリック）
$$\frac{dS}{dt} = -\beta SI, \qquad \frac{dI}{dt} = \beta SI - \gamma I$$
- $\beta = 0.5, \gamma = 0.2$（$R_0 = 2.5, S_c = 0.4$）。文献：Kermack & McKendrick (1927); Brauer & Castillo-Chavez (2012)。

### 11. Polking：多重平衡点
$$\frac{dx}{dt} = x^2 - y^2, \qquad \frac{dy}{dt} = x(2 - y)$$
- `bounds = [-4, 4, -2, 5]`。文献：Polking & Arnold (2004)。

### 12. 2次元線形系（Strogatz）
$$\frac{dx}{dt} = ax + by, \qquad \frac{dy}{dt} = cx + dy$$
- 文献：Strogatz (2018); Perko (2001)。

### 13. ブリュッセレーター化学振動子
$$\frac{dx}{dt} = A - (B + 1)x + x^2y, \qquad \frac{dy}{dt} = Bx - x^2y$$
- $A = 1.0, B = 3.0$。文献：Prigogine & Lefever (1968); Nicolis & Prigogine (1977)。
