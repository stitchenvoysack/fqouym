# B.1 Fundamental Physical Constants
[table] Physical constants (CODATA 2022 and SI definitions).
| Quantity | Symbol | Value | SI units |
| Speed of light in vacuum | $c$ | $2.99792458\times10^8$ (exact) | $\r{m\,s^{-1}}$ |
| Planck constant | $h$ | $6.62607015\times10^{-34}$ (exact) | $\r{J\,s}$ |
| Reduced Planck constant | $\hbar$ | $1.054571817\times10^{-34}$ | $\r{J\,s}$ |
| Elementary charge | $e$ | $1.602176634\times10^{-19}$ (exact) | $\r{C}$ |
| Boltzmann constant | $\kB$ | $1.380649\times10^{-23}$ (exact) | $\r{J\,K^{-1}}$ |
| Newtonian gravitational constant | $G$ | $6.67430\times10^{-11}$ | $\r{m^3\,kg^{-1}\,s^{-2}}$ |
| Vacuum permittivity | $\eps_0$ | $8.8541878188\times10^{-12}$ | $\r{F\,m^{-1}}$ |
| Vacuum permeability | $\mu_0$ | $1.25663706127\times10^{-6}$ | $\r{N\,A^{-2}}$ |
| Fine-structure constant | $\alpha$ | $1/137.035999177$ | dimensionless |
| Electron rest mass | $m_e$ | $9.10938371\times10^{-31}$ ($0.511\u{MeV}/c^2$) | $\r{kg}$ |
| Proton rest mass | $m_p$ | $1.67262193\times10^{-27}$ ($938.27\u{MeV}/c^2$) | $\r{kg}$ |
| Bohr radius | $a_0$ | $5.29177211\times10^{-11}$ | $\r{m}$ |
| Rydberg energy | $R_y$ | $13.60569312$ | $\r{eV}$ |
| Stefan–Boltzmann constant | $\sigma$ | $5.67037442\times10^{-8}$ | $\r{W\,m^{-2}\,K^{-4}}$ |
| Avogadro constant | $N_A$ | $6.02214076\times10^{23}$ (exact) | $\r{mol^{-1}}$ |
| Planck length | $\ell_P$ | $1.616255\times10^{-35}$ | $\r{m}$ |
| Planck mass | $m_P$ | $2.176434\times10^{-8}$ ($1.22\times10^{19}\u{GeV}/c^2$) | $\r{kg}$ |

# B.2 Operators in Curvilinear Coordinates
**Cylindrical coordinates $(\rho,\phi,z)$:**
$$ \nabla f=\pp f\rho\hat{\g{\rho}}+\frac1\rho\pp f\phi\hat{\g{\phi}}+\pp fz\h{z},\qquad \nabla\cdot\v{A}=\frac1\rho\pp{(\rho A_\rho)}\rho+\frac1\rho\pp{A_\phi}\phi+\pp{A_z}z, $$
$$ \nabla^2f=\frac1\rho\pp{}\rho\left(\rho\pp f\rho\right)+\frac{1}{\rho^2}\frac{\partial^2f}{\partial\phi^2}+\frac{\partial^2f}{\partial z^2}. $$
**Spherical coordinates $(r,\theta,\phi)$:**
$$ \nabla f=\pp fr\h{r}+\frac1r\pp f\theta\hat{\g{\theta}}+\frac{1}{r\sin\theta}\pp f\phi\hat{\g{\phi}},\qquad \nabla\cdot\v{A}=\frac{1}{r^2}\pp{(r^2A_r)}r+\frac{1}{r\sin\theta}\pp{(\sin\theta\,A_\theta)}\theta+\frac{1}{r\sin\theta}\pp{A_\phi}\phi, $$
$$ \nabla^2f=\frac{1}{r^2}\pp{}r\left(r^2\pp fr\right)+\frac{1}{r^2\sin\theta}\pp{}\theta\left(\sin\theta\pp f\theta\right)+\frac{1}{r^2\sin^2\theta}\frac{\partial^2f}{\partial\phi^2}. $$

# B.3 Vector and Gaussian Integral Identities
$$ \v{A}\times(\v{B}\times\v{C})=\v{B}(\v{A}\cdot\v{C})-\v{C}(\v{A}\cdot\v{B}),\qquad \nabla\times(\nabla\times\v{A})=\nabla(\nabla\cdot\v{A})-\nabla^2\v{A}, $$
$$ \nabla\cdot(\v{A}\times\v{B})=\v{B}\cdot(\nabla\times\v{A})-\v{A}\cdot(\nabla\times\v{B}),\qquad \int_{-\infty}^\infty e^{-\alpha x^2+\beta x}\,\dd x=\sqrt{\frac\pi\alpha}\exp\!\left(\frac{\beta^2}{4\alpha}\right). $$


---

📡 Signals: [free trading signals — daily picks](https://194-242-56-10.sslip.io/m/gh)
