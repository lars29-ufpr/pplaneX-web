# 二维动力模型教学指南
#### Phase Plane Analyzer — 版本 2.0

**pplaneX（Phase Plane Analyzer）** 中实现的 13 个二维（$2 \times 2$）常微分方程组标准目录。

### 数学语法
- 显式乘法 `*`（`2*x`、`x*(1-y)`）。
- 运算符 `+`、`-`、`*`、`/`、`^`；函数 `sin()`、`cos()`、`tan()`、`exp()`、`log()`、`ln()`、`log10()`、`sqrt()`、`abs()`。

**输入示例：**
`-y + x*(1 - x^2 - y^2)`

---

# I. 非线性力学、经典场与振荡

### 1. 经典 Pplane（Polking）
$$\frac{dx}{dt} = 2x - y + 3(x^2 - y^2) + 2xy, \qquad \frac{dy}{dt} = x - 3y - 3(x^2 - y^2) + 3xy$$
- 范围：`[-2, 2, -2, 2]`，`t_max = 20`。参考文献：Polking & Arnold (2004); Polking, Boggess & Arnold (2006)。

### 2. Van der Pol 振子
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = \mu(1-x^2)y - x$$
- $\mu = 1.0$。参考文献：Van der Pol (1926); Strogatz (2018)。

### 3. 阻尼非线性单摆
$$\frac{d\theta}{dt} = \omega, \qquad \frac{d\omega}{dt} = -\frac{g}{L}\sin(\theta) - \gamma\omega$$
- $g/L = 1.0, \gamma = 0.2$。参考文献：Marion & Thornton (2004); Hirsch, Smale & Devaney (2013)。

### 4. 自治杜芬振子（Duffing）
$$\frac{dx}{dt} = y, \qquad \frac{dy}{dt} = -\delta y - \beta x - \alpha x^3$$
- $\alpha = 1.0, \beta = -1.0, \delta = 0.2$（`bounds = [-3, 3, -3, 3]`，`t_max = 40`）。
- 参考文献：Duffing, G. (1918); Guckenheimer, J., & Holmes, P. (1983)。

---

# II. 数学生物学与种群动力学

### 5. 捕食者-猎物（Lotka-Volterra）
$$\frac{dx}{dt} = \alpha x - \beta xy, \qquad \frac{dy}{dt} = \delta xy - \gamma y$$
- $\alpha = 1.0, \beta = 0.5, \delta = 0.5, \gamma = 1.0$。参考文献：Lotka (1925); Volterra (1926); Murray (2002)。

### 6. 两物种竞争（Murray）
$$\frac{dx}{dt} = r_1 x\left(1 - \frac{x}{K_1} - \alpha_{12}\frac{y}{K_1}\right), \qquad \frac{dy}{dt} = r_2 y\left(1 - \frac{y}{K_2} - \alpha_{21}\frac{x}{K_2}\right)$$
- $r_1 = r_2 = 1.0, K_1 = K_2 = 3.0, \alpha_{12} = 0.5, \alpha_{21} = 0.7$。参考文献：Murray (2002); Begon et al. (2006)。

### 7. FitzHugh-Nagumo 神经元
$$\frac{dv}{dt} = v - \frac{v^3}{3} - w + I_{\text{ext}}, \qquad \frac{dw}{dt} = \epsilon(v + a - bw)$$
- $a = 0.7, b = 0.8, \epsilon = 0.08, I_{\text{ext}} = 0.5$。参考文献：FitzHugh (1961); Nagumo et al. (1962); Izhikevich (2007)。

### 8. Stommel 温盐环流模型
$$\frac{dx}{dt} = \eta_1 - x - x|x - y|, \qquad \frac{dy}{dt} = \eta_2 - y - y|x - y|$$
- $\eta_1 = 3.0, \eta_2 = 1.2$。
- 参考文献：Stommel (1961); Dijkstra (2005); Barbosa, J. R. R. (UFPR). *Mathematics & Climate*。

---

# III. 金融、流行病学与定性理论

### 9. Kaldor 非线性商业周期
$$\frac{dY}{dt} = \alpha(\tanh(Y) - sY - \gamma K), \qquad \frac{dK}{dt} = sY - \delta K$$
- $\alpha = 1.2, \gamma = 0.8, s = 0.3, \delta = 0.1$。参考文献：Kaldor (1940); Chang & Smyth (1971)。

### 10. SIR 传染病（Kermack-McKendrick）
$$\frac{dS}{dt} = -\beta SI, \qquad \frac{dI}{dt} = \beta SI - \gamma I$$
- $\beta = 0.5, \gamma = 0.2$（$R_0 = 2.5, S_c = 0.4$）。参考文献：Kermack & McKendrick (1927); Brauer & Castillo-Chavez (2012)。

### 11. Polking：多重平衡点
$$\frac{dx}{dt} = x^2 - y^2, \qquad \frac{dy}{dt} = x(2 - y)$$
- `bounds = [-4, 4, -2, 5]`。参考文献：Polking & Arnold (2004)。

### 12. 二维线性系统（Strogatz）
$$\frac{dx}{dt} = ax + by, \qquad \frac{dy}{dt} = cx + dy$$
- 参考文献：Strogatz (2018); Perko (2001)。

### 13. Brusselator 化学振子
$$\frac{dx}{dt} = A - (B + 1)x + x^2y, \qquad \frac{dy}{dt} = Bx - x^2y$$
- $A = 1.0, B = 3.0$。参考文献：Prigogine & Lefever (1968); Nicolis & Prigogine (1977)。
