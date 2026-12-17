Concise solutions and derivation steps for the 144 graded problems of chapters 1–3, 7–20 and 26–32. Each one also appears under its problem in the chapter itself.

# A.1 Chapter 1: Units, Vectors, Fields and Fourier Analysis
[prob 1.1 B]
=>
Balance quadratic drag $\rho_aR^2v_t^2\sim$ weight $\rho_wR^3g\implies v_t\propto\sqrt{(\rho_w/\rho_a)gR}$.
[prob 1.2 B]
=>
$\v{A}\cdot\v{B}=-2-4+6=0$ (orthogonal, $\theta=90^\circ$); $\v{A}\times\v{B}=(-2-12,\,-3-4,\,8-1)=(-14,-7,7)$.
[prob 1.3 U]
=>
$[\nabla\times(\nabla\times\v{A})]_i=\eps_{ijk}\partial_j(\eps_{klm}\partial_lA_m)=(\delta_{il}\delta_{jm}-\delta_{im}\delta_{jl})\partial_j\partial_lA_m=\partial_i(\nabla\cdot\v{A})-\nabla^2A_i$. Similarly $\partial_i(\eps_{ijk}A_jB_k)=B_k(\eps_{kij}\partial_iA_j)-A_j(\eps_{jik}\partial_iB_k)=\v{B}\cdot(\nabla\times\v{A})-\v{A}\cdot(\nabla\times\v{B})$.
[prob 1.4 U]
=>
With $h_r=1$, $h_\theta=r$, $h_\phi=r\sin\theta$:
$$ \nabla^2\psi=\frac{1}{r^2}\partial_r(r^2\partial_r\psi)+\frac{1}{r^2\sin\theta}\partial_\theta(\sin\theta\,\partial_\theta\psi)+\frac{1}{r^2\sin^2\theta}\partial_\phi^2\psi. $$
[prob 1.5 G]
=>
Write the integral as $\frac12\op{Re}\int_{-\infty}^\infty\frac{e^{iax}}{x^2+b^2}\,\dd x$ and close in the upper half-plane around $x=ib$ to get $\frac12(2\pi i)\frac{e^{-ab}}{2ib}=\frac{\pi}{2b}e^{-ab}$; as $a\to0$, $\int_0^\infty\frac{\dd x}{x^2+b^2}=\frac{\pi}{2b}$.
[prob 1.6 G]
=>
$([J_a,J_b])_{ij}=(-i\eps_{aik})(-i\eps_{bkj})-(a\leftrightarrow b)=-\eps_{aik}\eps_{bkj}+\eps_{bik}\eps_{akj}$
$$ =\delta_{ab}\delta_{ij}-\delta_{aj}\delta_{ib}-(\delta_{ba}\delta_{ij}-\delta_{bj}\delta_{ia})=\delta_{ia}\delta_{jb}-\delta_{ib}\delta_{ja}=\eps_{abc}\eps_{cij}=i\eps_{abc}(J_c)_{ij}. $$

# A.2 Chapter 2: Motion, Forces, Energy and Momentum
[prob 2.1 B]
=>
$a=g(\sin30^\circ-0.25\cos30^\circ)=2.78\u{m/s^2}$; $v=\sqrt{2(2.78)(4)}=4.72\u{m/s}$.
[prob 2.2 B]
=>
$v_{\max}=\sqrt{\mu_sgR}=\sqrt{0.70\times9.81\times80}=23.4\u{m/s}$.
[prob 2.3 U]
=>
$m_2g-T_2=m_2a$, $T_1-m_1g=m_1a$, $(T_2-T_1)R=\frac12MR^2(a/R)\implies a=\frac{(m_2-m_1)g}{m_1+m_2+M/2}$, $T_1=m_1(g+a)$, $T_2=m_2(g-a)$.
[prob 2.4 U]
=>
$m_0/m_f=e^{7.8/3.5}\approx9.29$ (89.2% propellant). Multi-stage rockets discard empty tanks so fuel isn’t wasted accelerating dead mass.
[prob 2.5 G]
=>
With $z$ upward, $v_z=-gt$, $+x$ East and $+y$ North, $\ddot x=-2\Omega_y\dot z=2(\Omega_\oplus\cos\lambda)\,gt$. Integrating twice gives $\Delta x=\frac13\Omega_\oplus\cos\lambda\,gt^3$; substituting $t=\sqrt{2h/g}$ yields $\Delta x=\frac13\Omega_\oplus\cos\lambda\sqrt{8h^3/g}$.
[prob 2.6 G]
=>
Static weight on scale is $\frac{Mg}{L}x$; impact momentum rate is $\dot mv=\left(\frac MLv\right)v=\frac ML(2gx)=\frac{2Mg}{L}x$. Total force $N(x)=\frac{3Mg}{L}x\to3Mg$ at $x=L$.

# A.3 Chapter 3: Rotation, Rigid Bodies and Gravitation
[prob 3.1 B]
=>
$I_{\r{cm}}=\int_{-L/2}^{L/2}\frac MLx^2\,\dd x=\frac{1}{12}ML^2$; $I_{\r{end}}=\frac{1}{12}ML^2+M(L/2)^2=\frac13ML^2$.
[prob 3.2 B]
=>
$r=(GM_\oplus T^2/4\pi^2)^{1/3}\approx42{,}164\u{km}\implies h=r-R_\oplus\approx35{,}793\u{km}$.
[prob 3.3 U]
=>
Torque magnitude $\tau=Mg\ell\sin\theta$; horizontal angular momentum component is $L_\perp=I_3\omega_s\sin\theta$, so $\Omega_p=\frac{\tau}{L_\perp}=\frac{Mg\ell}{I_3\omega_s}$.
[prob 3.4 U]
=>
Inside a uniform sphere at radius $r$, $F(r)=-\frac{GM(r)m}{r^2}=-\frac{GMm}{R_\oplus^3}r=-m\frac{g}{R_\oplus}r$, giving SHM with $\omega=\sqrt{g/R_\oplus}$ and $T=2\pi\sqrt{R_\oplus/g}=84.4\u{min}$.
[prob 3.5 G]
=>
Time-averaging $\dv{}t\left(\sum_a\v{p}_a\cdot\v{r}_a\right)=2T-\sum_a\v{r}_a\cdot\nabla_aV=2T-kV$ to zero gives $2\avg{T}=k\avg{V}$. For clusters ($k=-1$), $M\approx\frac{5R\sigma_v^2}{G}$.
[prob 3.6 G]
=>
With $I_1=I_2$ and $\g{\tau}=\v{0}$, Euler’s equations give $\dot\omega_3=0$, $\dot\omega_1=-\Omega_b\omega_2$, $\dot\omega_2=+\Omega_b\omega_1$ with $\Omega_b=\frac{I_3-I_1}{I_1}\omega_3$.

# A.4 Chapter 7: Lagrangian and Hamiltonian Mechanics
[prob 7.1 B]
=>
Using wedge position $X$ and block slide distance $s$, $L=\frac12M\dot X^2+\frac12m(\dot X^2+\dot s^2+2\dot X\dot s\cos\theta)+mgs\sin\theta$, yielding $\ddot s=\frac{(M+m)g\sin\theta}{M+m\sin^2\theta}$.
[prob 7.2 B]
=>
$L=\frac12m\ell^2(\dot\theta^2+\sin^2\theta\,\dot\phi^2)+mg\ell\cos\theta$. The $\theta$ equation is $\ddot\theta=\sin\theta\cos\theta\,\dot\phi^2-\frac g\ell\sin\theta$; $\phi$ is cyclic $\implies p_\phi=m\ell^2\sin^2\theta\,\dot\phi=\text{const}$ ($L_z$ conserved).
[prob 7.3 U]
=>
$\delta z=a\epsilon$, $\delta\phi=\epsilon\implies Q=p_za+p_\phi=ma\dot z+mr^2\dot\phi=\text{const}$.
[prob 7.4 U]
=>
$\{Q,P\}=\pp Qq\pp Pp-\pp Qp\pp Pq=\left(-\frac1q\right)(-q\csc^2p)-(\cot p)(\cot p)=\csc^2p-\cot^2p=1$.
[prob 7.5 G]
=>
$S(q,t)=W(q)-Et$ gives $p=\sqrt{2mE-m^2\omega^2q^2}$, enclosing ellipse area $\oint p\,\dd q=2\pi E/\omega\implies J=\frac{1}{2\pi}\oint p\,\dd q=E/\omega$.
[prob 7.6 G]
=>
By the Jacobi identity, $\{\{A,B\},H\}=-\{\{B,H\},A\}-\{\{H,A\},B\}=0+0=0$, so $\{A,B\}$ is conserved.

# A.5 Chapter 8: Oscillations, Sound and Waves
[prob 8.1 B]
=>
$v=2Lf_1=429\u{m/s}\implies T=\mu v^2=147.2\u{N}$.
[prob 8.2 B]
=>
Approaching: $700\cdot\frac{340}{340-34}=777.8\u{Hz}$; receding: $700\cdot\frac{340}{340+34}=636.4\u{Hz}$.
[prob 8.3 U]
=>
Instantaneous power $P=-T(\partial_xy)(\partial_ty)=Tk\omega A^2\sin^2(kx-\omega t)$; averaging $\avg{\sin^2}=\frac12$ and $Tk=\mu v\omega$ gives $\avg{P}=\frac12\mu v\omega^2A^2$.
[prob 8.4 U]
=>
$P(\omega)\propto\frac{\omega^2}{(\omega_0^2-\omega^2)^2+(\omega_0\omega/Q)^2}$. Half-power occurs when $|\omega_0^2-\omega^2|=\omega_0\omega/Q\implies\Delta\omega_{\r{FWHM}}=\omega_+-\omega_-=\omega_0/Q$.
[prob 8.5 G]
=>
Factoring $(\partial_t-v\partial_x)(\partial_t+v\partial_x)y=0\implies y=F(x-vt)+G(x+vt)$; matching $F+G=f$ and $v(G'-F')=g$ yields d’Alembert’s formula.
[prob 8.6 G]
=>
$m\ddot u_n=K(u_{n+1}+u_{n-1}-2u_n)$; substituting $u_n=Ae^{i(kna-\omega t)}$ gives $\omega^2=\frac{4K}{m}\sin^2(ka/2)$. Thus $v_g=\dv\omega k=a\sqrt{K/m}\cos(ka/2)\to0$ at $k=\pi/a$.

# A.6 Chapter 9: Chaos and Fluid Mechanics
[prob 9.1 B]
=>
Continuity: $v_2=2(10/5)^2=8\u{m/s}$; Bernoulli: $P_2=150\u{kPa}+\frac12(1000)(2^2-8^2)\u{Pa}=120\u{kPa}$.
[prob 9.2 B]
=>
$x^*=rx^*(1-x^*)\implies x^*=0$ or $1-1/r$. Stability requires $|f'(x^*)|=|r(1-2x^*)|=|2-r|<1\implies1<r<3$; at $r=3$, $f'(x^*)=-1$ triggers period-doubling.
[prob 9.3 U]
=>
Applying Bernoulli from free surface ($P_{\r{atm}}$, $v\approx0$, $z=h$) to exit jet ($P_{\r{atm}}$, $v$, $z=0$) gives $\rho gh=\frac12\rho v^2\implies v=\sqrt{2gh}$.
[prob 9.4 U]
=>
Bacterium: $\r{Re}=4\times10^{-5}$ (pure viscous Stokes regime, zero inertia). Airliner: $\r{Re}=8.3\times10^7$ (highly turbulent inertial regime).
[prob 9.5 G]
=>
$[E(k)]=L^3T^{-2}=[\eps]^a[k]^b=L^{2a-b}T^{-3a}\implies a=2/3$, $b=-5/3$.
[prob 9.6 G]
=>
Using $(\v{u}\cdot\nabla)\v{u}=\frac12\nabla u^2-\v{u}\times\g{\omega}$ and taking $\nabla\times$ kills $\nabla p$ and $\nabla u^2$, yielding $\frac{D\g{\omega}}{Dt}=(\g{\omega}\cdot\nabla)\v{u}+\nu\nabla^2\g{\omega}$. In 2D, $\g{\omega}\perp\v{u}$, so $(\g{\omega}\cdot\nabla)\v{u}\equiv0$, conserving enstrophy $\int\omega^2\,\dd A$ and forcing energy to cascade backward to large scales.

# A.7 Chapter 10: Heat, Kinetic Theory and Thermodynamics
[prob 10.1 B]
=>
$v_{\r{rms}}(\r{O_2})=\sqrt{3RT/M}=483.6\u{m/s}$; $\r{H_2}$ is $4\times$ faster ($1.93\u{km/s}$), enabling Jeans atmospheric escape.
[prob 10.2 B]
=>
$\r{COP}_{\r{hp}}=\frac{T_H}{T_H-T_C}=294.15/26=11.31\implies P_{\min}=0.884\u{kW}$.
[prob 10.3 U]
=>
$\eta=1-\frac{Q_C}{Q_H}=1-\frac{T_4-T_1}{T_3-T_2}$; along adiabats $T_2/T_1=T_3/T_4=r^{\gamma-1}\implies\eta_{\r{Otto}}=1-r^{1-\gamma}$.
[prob 10.4 U]
=>
$\dv PT=\frac{L}{T(RT/P)}\implies\frac{\dd P}{P}=\frac LR\frac{\dd T}{T^2}\implies\ln(P/P_0)=-\frac LR\left(\frac1T-\frac{1}{T_0}\right)$.
[prob 10.5 G]
=>
Expanding $S(T,V)$ along an isobar and using a Maxwell relation:
$$ \begin{aligned}C_P-C_V&=T\left(\pp ST\right)_P-T\left(\pp ST\right)_V=T\left(\pp SV\right)_T\left(\pp VT\right)_P=T\left(\pp PT\right)_V\left(\pp VT\right)_P\\&=-T\frac{(\partial V/\partial T)_P^2}{(\partial V/\partial P)_T}=\frac{TV\alpha^2}{\kappa_T}\ge0.\end{aligned} $$
[prob 10.6 G]
=>
Reversible operation $\Delta S_{\r{tot}}=C\ln(T_f^2/T_1T_2)=0\implies T_f=\sqrt{T_1T_2}$ and $W_{\max}=C(T_1+T_2-2T_f)=C(\sqrt{T_1}-\sqrt{T_2})^2$.

# A.8 Chapter 11: Statistical Mechanics and Quantum Gases
[prob 11.1 B]
=>
$\eps_F=\frac{\hbar^2}{2m}(3\pi^2n)^{2/3}=7.03\u{eV}$, $T_F=\eps_F/\kB=81{,}600\u{K}$.
[prob 11.2 B]
=>
Two Gaussian integrals:
$$ Z_1=\frac1h\int_{-\infty}^\infty e^{-\beta p^2/2m}\,\dd p\int_{-\infty}^\infty e^{-\beta m\omega^2x^2/2}\,\dd x=\frac1h\sqrt{\frac{2\pi m}{\beta}}\sqrt{\frac{2\pi}{\beta m\omega^2}}=\frac{1}{\beta\hbar\omega}=\frac{\kB T}{\hbar\omega}; $$
$\avg{E}=-\partial_\beta\ln Z_1=\kB T$.
[prob 11.3 U]
=>
Photon mode density (2 polarizations) $g(\omega)=\frac{\omega^2}{\pi^2c^3}$; multiplying by $\hbar\omega/(e^{\beta\hbar\omega}-1)$ gives Planck’s law. Per unit wavelength, maximizing $x^5/(e^x-1)$ gives $x\approx4.965\implies\lambda_{\max}T=hc/(4.965\kB)=2.898\times10^{-3}\u{m\cdot K}$.
[prob 11.4 U]
=>
$E=\int_0^{\eps_F}\eps g(\eps)\,\dd\eps\propto\int_0^{\eps_F}\eps^{3/2}\,\dd\eps=\frac25\eps_F^{5/2}$, while $N\propto\frac23\eps_F^{3/2}\implies E/N=\frac35\eps_F$ and $P=\frac23E/V=\frac25n\eps_F$.
[prob 11.5 G]
=>
In $d\le2$, $g(\eps)\propto\eps^{d/2-1}$, so $\int_0^\infty\frac{\eps^{d/2-1}}{e^{\beta\eps}-1}\,\dd\eps$ diverges at $\eps\to0$ (no finite ceiling for excited states $\implies T_c=0$).
[prob 11.6 G]
=>
Fixing $N=\int_0^\infty g(\eps)f(\eps)\,\dd\eps\approx\int_0^\mu g(\eps)\,\dd\eps+\frac{\pi^2}{6}(\kB T)^2g'(\mu)=\int_0^{\eps_F}g(\eps)\,\dd\eps$ gives $(\mu-\eps_F)g(\eps_F)\approx-\frac{\pi^2}{6}(\kB T)^2g'(\eps_F)$; with $g\propto\eps^{1/2}$, $g'/g=\frac{1}{2\eps_F}\implies\mu(T)\approx\eps_F\left[1-\frac{\pi^2}{12}(\kB T/\eps_F)^2\right]$.

# A.9 Chapter 12: Phase Transitions and Non-Equilibrium Physics
[prob 12.1 B]
=>
Taking $R=0.5\u{\mu m}$, $D=4.4\times10^{-13}\u{m^2/s}$; $t\approx L^2/(2D)\approx114\u{s}$.
[prob 12.2 B]
=>
For $T<T_c$, $f_{\min}(T)=f_0-\frac{a_0^2(T_c-T)^2}{4b}\implies C_V=-T\partial_T^2f_{\min}=\frac{a_0^2T}{2b}$ (jumping by $\frac{a_0^2T_c}{2b}$ at $T_c$).
[prob 12.3 U]
=>
Minimizing $f=a_0(T-T_c)m^2+bm^4-hm$ for $T>T_c$ and small $h$ gives $2a_0(T-T_c)m\approx h\implies\chi=\left.\pp mh\right|_{h=0}=\frac{1}{2a_0(T-T_c)}$ ($\gamma=1$).
[prob 12.4 U]
=>
$P(x,t+\Delta t)=\frac12[P(x-\Delta x,t)+P(x+\Delta x,t)]$; Taylor-expanding to first order in $\Delta t$ and second order in $\Delta x$ gives $\partial_tP=D\partial_x^2P$ with $D=\frac{(\Delta x)^2}{2\Delta t}$.
[prob 12.5 G]
=>
Tracing out $s_{2i}$ gives $\tanh K'=\tanh^2K$, with fixed points $K^*=0$ (disordered, stable) and $K^*=\infty$ ($T=0$, unstable).
[prob 12.6 G]
=>
Comparing order-parameter fluctuations $\avg{\delta m^2}$ integrated over a correlation volume $\xi^d$ to $m_0^2$ yields ratio $\propto|t|^{(d-4)/2}$, which diverges as $t\to0$ whenever $d<4$.

# A.10 Chapter 13: Electrostatics, Dielectrics and Circuits
[prob 13.1 B]
=>
$E(r<R)=\frac{Qr}{4\pi\eps_0R^3}$, $E(r>R)=\frac{Q}{4\pi\eps_0r^2}$; $V(r<R)=\frac{Q}{8\pi\eps_0R}(3-r^2/R^2)$, $V(r>R)=\frac{Q}{4\pi\eps_0r}$.
[prob 13.2 B]
=>
$f_0=\frac{1}{2\pi\sqrt{LC}}=318.3\u{Hz}$, $Q=\frac{\omega_0L}{R}=5.0$, $P_{\r{res}}=V_{\r{rms}}^2/R=1440\u{W}$.
[prob 13.3 U]
=>
Series combination of air half and dielectric half: $C=\frac{2\kappa}{\kappa+1}\frac{\eps_0A}{d}$.
[prob 13.4 U]
=>
$U=\frac{\eps_0}{2}\int_0^RE_{\r{in}}^2\,4\pi r^2\,\dd r+\frac{\eps_0}{2}\int_R^\infty E_{\r{out}}^2\,4\pi r^2\,\dd r=\frac{Q^2}{4\pi\eps_0R}\left(\frac{1}{10}+\frac12\right)=\frac35\frac{Q^2}{4\pi\eps_0R}$.
[prob 13.5 G]
=>
Inside, $V=0$. Outside the sphere, $V(r,\theta)=-E_0(r-R^3/r^2)\cos\theta$ satisfies $\nabla^2V=0$, $V(R,\theta)=0$, and $V\to-E_0r\cos\theta$; comparing the $1/r^2$ term to $\frac{p\cos\theta}{4\pi\eps_0r^2}$ gives $p=4\pi\eps_0R^3E_0$.
[prob 13.6 G]
=>
Requiring
$$ V(R,\theta)=\frac{1}{4\pi\eps_0}\left[\frac{q}{\sqrt{R^2+a^2-2aR\cos\theta}}+\frac{q'}{\sqrt{R^2+b^2-2bR\cos\theta}}\right]=0 $$
for all $\theta$ enforces $b=R^2/a$ and $q'=-qR/a$.

# A.11 Chapter 14: Magnetism, Induction and Maxwell’s Equations
[prob 14.1 B]
=>
$r_c=\frac{mv}{qB}=4.18\u{cm}$, $T=\frac{2\pi m}{qB}=1.31\times10^{-7}\u{s}$.
[prob 14.2 B]
=>
$\c{E}_{\max}=BA\omega=4.52\u{V}$, $I_{\max}=2.26\u{A}$.
[prob 14.3 U]
=>
$B(r<R)=\frac{\mu_0Ir}{2\pi R^2}$, $B(r>R)=\frac{\mu_0I}{2\pi r}$; $U/\ell=\int_0^R\frac{B^2}{2\mu_0}\,2\pi r\,\dd r=\frac{\mu_0I^2}{16\pi}=\frac12(L_{\r{int}}/\ell)I^2\implies L_{\r{int}}/\ell=\frac{\mu_0}{8\pi}$.
[prob 14.4 U]
=>
$\Phi_E=Q/\eps_0\implies I_d=\eps_0\dot\Phi_E=\dot Q=I$; by Ampère–Maxwell, $B(r)=\frac{\mu_0Ir}{2\pi R^2}$ inside the gap (plates of radius $R$).
[prob 14.5 G]
=>
$E_r=\frac{V}{r\ln(b/a)}$, $B_\phi=\frac{\mu_0I}{2\pi r}\implies S_z=\frac{VI}{2\pi r^2\ln(b/a)}$. Integrating $\int_a^bS_z\,2\pi r\,\dd r=VI$.
[prob 14.6 G]
=>
$T_{rr}=-\frac{B^2}{2\mu_0}$ inside and $0$ outside, exerting outward radial pressure $P_B=\frac{B^2}{2\mu_0}$.

# A.12 Chapter 15: Electromagnetic Waves and Radiation
[prob 15.1 B]
=>
From $\delta=\sqrt{2/(\mu_0\sigma\omega)}$: $\delta(60\u{Hz})=8.4\u{mm}$; $\delta(2.4\u{GHz})=1.33\u{\mu m}$.
[prob 15.2 B]
=>
$\theta_B=67.5^\circ$ (air$\,\to\,$diamond), $\theta_c=24.4^\circ$ (diamond$\,\to\,$air).
[prob 15.3 U]
=>
$f_{10}=\frac{c}{2a}=6.56\u{GHz}$; $f_{20}=\frac ca=13.11\u{GHz}$; $f_{01}=\frac{c}{2b}=14.75\u{GHz}$.
[prob 15.4 U]
=>
$\dv Et=\frac{e^2}{8\pi\eps_0r^2}\dv rt=-\frac{e^2a^2}{6\pi\eps_0c^3}$ with $a=\frac{e^2}{4\pi\eps_0m_er^2}$; integrating from $r=a_0$ to $0$ gives $\tau_{\r{collapse}}\approx1.6\times10^{-11}\u{s}$.
[prob 15.5 G]
=>
Causality implies $\chi(\omega)$ is analytic in the upper half $\omega$-plane; applying Cauchy’s principal-value integral along the real axis yields
$$ \chi_1(\omega)=\frac1\pi\c{P}\!\int_{-\infty}^\infty\frac{\chi_2(\omega')}{\omega'-\omega}\,\dd\omega',\qquad \chi_2(\omega)=-\frac1\pi\c{P}\!\int_{-\infty}^\infty\frac{\chi_1(\omega')}{\omega'-\omega}\,\dd\omega'. $$
[prob 15.6 G]
=>
For circular motion ($\v{a}\perp\v{v}$, $a=v^2/\rho\approx c^2/\rho$), Liénard’s formula gives $P=\frac{q^2c\gamma^4}{6\pi\eps_0\rho^2}\propto(E/mc^2)^4/\rho^2$. Since $(m_p/m_e)^4\approx1.1\times10^{13}$, protons lose 13 orders of magnitude less synchrotron power than electrons.

# A.13 Chapter 16: Interference, Diffraction and Matrix Optics
[prob 16.1 B]
=>
$s_i=+30\u{cm}$, $M=-2$ (real, inverted, $2\times$ magnified).
[prob 16.2 B]
=>
$t_{\min}=\lambda/(4n)=99.6\u{nm}$.
[prob 16.3 U]
=>
$\theta_{\min}=1.22(2\times10^{-6}/6.5)=3.75\times10^{-7}\u{rad}=0.077''$.
[prob 16.4 U]
=>
$M_{\r{tot}}=M_{\r{lens}}(f_2)M_{\r{free}}(d)M_{\r{lens}}(f_1)$ has lower-left element $C=-\frac{1}{f_1}-\frac{1}{f_2}+\frac{d}{f_1f_2}\equiv-\frac{1}{f_{\r{eff}}}$.
[prob 16.5 G]
=>
Expanding $|\v{r}-\v{r}'|\approx z-\frac{xx'+yy'}{z}$ in the Fresnel–Kirchhoff integral turns $e^{ik|\v{r}-\v{r}'|}$ into $e^{ikz}e^{-i(k_xx'+k_yy')}$ with $k_x=kx/z$, $k_y=ky/z$, yielding the exact 2D Fourier transform of $t(x',y')$.
[prob 16.6 G]
=>
Summing $E_t=E_0t^2\sum_{m=0}^\infty(r^2e^{i\delta})^m=\frac{E_0t^2}{1-Re^{i\delta}}$ and taking $|E_t/E_0|^2$ with $t^2=1-R$ gives $T=\frac{(1-R)^2}{(1-R)^2+4R\sin^2(\delta/2)}=[1+F\sin^2(\delta/2)]^{-1}$, $F=\frac{4R}{(1-R)^2}$.

# A.14 Chapter 17: Special Relativity
[prob 17.1 B]
=>
$\gamma=10.01$; lab distance $\gamma v\tau_0=6.57\u{km}$; muon-frame distance $656\u{m}$.
[prob 17.2 B]
=>
$u=\frac{0.8c+0.8c}{1+0.64}=\frac{1.6}{1.64}c=0.9756c$.
[prob 17.3 U]
=>
Stay-at-home twin follows a straight inertial worldline maximizing proper time ($\tau_{\r{Earth}}=T$); traveling twin accelerates to turn around, following a bent worldline with $\tau_{\r{ship}}=T\sqrt{1-v^2/c^2}<T$.
[prob 17.4 U]
=>
Rearranging $p_e'=p_\gamma+p_e-p_\gamma'$ and squaring gives $m_e^2c^2=m_e^2c^2+2(p_\gamma\cdot p_e-p_\gamma'\cdot p_e-p_\gamma\cdot p_\gamma')\implies\frac{1}{E'}-\frac1E=\frac{1-\cos\theta}{m_ec^2}\implies\Delta\lambda=\frac{h}{m_ec}(1-\cos\theta)$.
[prob 17.5 G]
=>
Contracting all indices explicitly: $F_{\mu\nu}F^{\mu\nu}=2(-E^2/c^2+B^2)$ and $\frac12\eps^{\mu\nu\rho\sigma}F_{\rho\sigma}F_{\mu\nu}=-\frac4c\v{E}\cdot\v{B}$. Fully contracted scalars take the same value in every inertial frame.
[prob 17.6 G]
=>
Varying $\delta\L=-\frac{1}{2\mu_0}F^{\mu\nu}(\partial_\mu\delta A_\nu-\partial_\nu\delta A_\mu)+J^\nu\delta A_\nu$ and integrating by parts gives $\left(\frac{1}{\mu_0}\partial_\mu F^{\mu\nu}+J^\nu\right)\delta A_\nu=0\implies\partial_\mu F^{\mu\nu}=-\mu_0J^\nu$, which by antisymmetry is $\partial_\nu F^{\mu\nu}=\mu_0J^\mu$.

# A.15 Chapter 18: Foundations of Quantum Mechanics
[prob 18.1 B]
=>
$E_\gamma=hc/\lambda=4.96\u{eV}<5.1\u{eV}$ (no emission); $\lambda_0=hc/\Phi=243.1\u{nm}$.
[prob 18.2 B]
=>
$E_1=\frac{\pi^2\hbar^2}{2m_e(0.2\times10^{-9}\u{m})^2}=9.40\u{eV}$.
[prob 18.3 U]
=>
$\hat x^2=\frac{\hbar}{2m\omega}(\hat a^2+\hat a^{\dagger2}+2\hat a^\dagger\hat a+1)\implies\avg{\hat x^2}_n=\frac{\hbar}{m\omega}\left(n+\frac12\right)$; similarly $\avg{\hat p^2}_n=m\omega\hbar\left(n+\frac12\right)$, giving $\Delta x\,\Delta p=\left(n+\frac12\right)\hbar$.
[prob 18.4 U]
=>
$|\psi(x,t)|^2=\frac12[\psi_1^2+\psi_2^2+2\psi_1\psi_2\cos(\omega_{21}t)]\implies\avg{x}(t)=\frac L2-\frac{16L}{9\pi^2}\cos(\omega_{21}t)$.
[prob 18.5 G]
=>
Using $\hat a|\alpha\rangle=\alpha|\alpha\rangle$ and $\langle\alpha|\hat a^\dagger=\alpha^*\langle\alpha|$ gives $(\Delta x)^2=\frac{\hbar}{2m\omega}$ and $(\Delta p)^2=\frac{m\omega\hbar}{2}$, so $\Delta x\,\Delta p=\hbar/2$ for all $t$ since $e^{-i\hat Ht/\hbar}|\alpha\rangle=e^{-i\omega t/2}|\alpha e^{-i\omega t}\rangle$.
[prob 18.6 G]
=>
Evaluating $I=\int_R^{r_0}\sqrt{\frac{2Ze^2}{4\pi\eps_0r}-E_\alpha}\,\dd r=\frac{Ze^2}{4\eps_0\sqrt{E_\alpha}}-\O(\sqrt R)$ yields $\ln\tau\propto\frac{2\sqrt{2m}}{\hbar}I\propto ZE_\alpha^{-1/2}$.

# A.16 Chapter 19: Angular Momentum, Spin and the Hydrogen Atom
[prob 19.1 B]
=>
$656.3\u{nm}$ (H$\alpha$), $486.1\u{nm}$ (H$\beta$), $434.0\u{nm}$ (H$\gamma$).
[prob 19.2 B]
=>
Eigenvalues $\pm1$; eigenvectors of $\sigma_x$: $\frac{1}{\sqrt2}\begin{pmatrix}1\\\pm1\end{pmatrix}$; of $\sigma_y$: $\frac{1}{\sqrt2}\begin{pmatrix}1\\\pm i\end{pmatrix}$.
[prob 19.3 U]
=>
$\avg{r}_{1s}=\frac{4}{a_0^3}\int_0^\infty r^3e^{-2r/a_0}\,\dd r=\frac32a_0$; $\avg{1/r}_{1s}=\frac{1}{a_0}\implies\avg{V}=-27.2\u{eV}=2E_1$, so $\avg{T}=E_1-\avg{V}=+13.6\u{eV}=-\frac12\avg{V}$.
[prob 19.4 U]
=>
Triplet ($s=1$): $|{\uparrow\uparrow}\rangle$, $\frac{1}{\sqrt2}(|{\uparrow\downarrow}\rangle+|{\downarrow\uparrow}\rangle)$, $|{\downarrow\downarrow}\rangle$. Singlet ($s=0$): $\frac{1}{\sqrt2}(|{\uparrow\downarrow}\rangle-|{\downarrow\uparrow}\rangle)$.
[prob 19.5 G]
=>
By the Wigner–Eckart projection theorem, $\langle jm_j|(\v{L}+2\v{S})|jm_j\rangle=\frac{\avg{(\v{L}+2\v{S})\cdot\v{J}}}{\hbar^2j(j+1)}\avg{\v{J}}=g_J\avg{\v{J}}$; using $2\v{S}\cdot\v{J}=J^2+S^2-L^2$ yields $g_J=1+\frac{j(j+1)+s(s+1)-\ell(\ell+1)}{2j(j+1)}$.
[prob 19.6 G]
=>
Direct commutator algebra confirms $[\h{M},\hat H]=\v{0}$, and rescaling $\h{N}=\sqrt{\frac{-m}{2\hat H}}\,\h{M}$ on bound states yields $[\hat L_i,\hat N_j]=i\hbar\eps_{ijk}\hat N_k$ and $[\hat N_i,\hat N_j]=i\hbar\eps_{ijk}\hat L_k$, the exact Lie algebra $\mathfrak{so}(4)\cong\mathfrak{su}(2)\oplus\mathfrak{su}(2)$.

# A.17 Chapter 20: Perturbation Theory, Scattering and Path Integrals
[prob 20.1 B]
=>
If both fermions occupied state $\phi$, $\psi(1,2)=\phi(1)\phi(2)-\phi(2)\phi(1)\equiv0$. In $\r{H_2}$, opposite spins form an antisymmetric spin singlet, allowing a symmetric bonding spatial orbital that concentrates electron density between the nuclei.
[prob 20.2 B]
=>
$\rho=\begin{pmatrix}\cos^2(\theta/2)&\frac12\sin\theta\,e^{-i\phi}\\[3pt]\frac12\sin\theta\,e^{i\phi}&\sin^2(\theta/2)\end{pmatrix}$; $\Tr(\rho)=1$ and $\rho^2=\rho\implies\Tr(\rho^2)=1$.
[prob 20.3 U]
=>
Diagonal elements $\langle2s|z|2s\rangle=\langle2p_0|z|2p_0\rangle=0$ by parity; off-diagonal $\langle2s|eE_0z|2p_0\rangle=-3eE_0a_0\implies$ eigenvalues $\pm3eE_0a_0$.
[prob 20.4 U]
=>
$\avg{H}(\alpha)=\frac{\hbar^2\alpha}{2m}+\frac{3\lambda}{16\alpha^2}$; minimizing $\dv{\avg{H}}\alpha=0$ gives $\alpha^*=\left(\frac{3m\lambda}{4\hbar^2}\right)^{1/3}$ and $E_{\r{var}}=0.6814\left(\frac{\hbar^4\lambda}{m^2}\right)^{1/3}$ (within 2% of the exact numerical value $0.6680$).
[prob 20.5 G]
=>
$\rho_A=\Tr_B|\Phi^+\rangle\langle\Phi^+|=\frac12I_2\implies S(\rho_A)=1$ ebit, the maximum $\log_2d$ for a qubit ($d=2$).
[prob 20.6 G]
=>
Repeatedly applying
$$ \int_{-\infty}^\infty\exp\!\left[ia(x-x_1)^2+ib(x_2-x)^2\right]\dd x=\sqrt{\frac{i\pi}{a+b}}\exp\!\left[\frac{iab}{a+b}(x_2-x_1)^2\right] $$
across $N-1$ slices collapses to $K=\sqrt{\frac{m}{2\pi i\hbar T}}\exp\!\left[\frac{im(x_f-x_i)^2}{2\hbar T}\right]$.

# A.18 Chapter 26: Crystals, Phonons and Energy Bands
[prob 26.1 B]
=>
$a=0.154/(2\sin15.8^\circ)=0.283\u{nm}$.
[prob 26.2 B]
=>
In metals, carrier density $n$ is fixed while higher $T$ increases phonon scattering (raising resistivity); in semiconductors, $n_i\propto e^{-E_g/2\kB T}$ surges exponentially with $T$, overwhelming scattering.
[prob 26.3 U]
=>
Inserting Bloch amplitudes $c_n=e^{ikna}$ into $Ec_n=\eps_0c_n-t(c_{n+1}+c_{n-1})$ gives $E(k)$. Then $v_g=\frac{2ta}{\hbar}\sin(ka)$; $(m^*)^{-1}=\frac{2ta^2}{\hbar^2}\cos(ka)$, which turns negative for $|k|>\pi/(2a)$—an electron accelerating backward under $\v{E}$ behaves like a positively charged hole accelerating forward.
[prob 26.4 U]
=>
$V_{\r{bi}}=\frac{\kB T}{e}\ln\frac{N_AN_D}{n_i^2}=0.02585\ln\!\left(\frac{10^{33}}{2.25\times10^{20}}\right)=0.75\u{V}$.
[prob 26.5 G]
=>
FCC primitive vectors $\v{a}_1=\frac a2(\hat y+\hat z)$, etc. yield reciprocal vectors $\v{b}_1=\frac{2\pi}{a}(-\hat x+\hat y+\hat z)$, etc., which generate a BCC lattice with first BZ volume $4(2\pi/a)^3$.
[prob 26.6 G]
=>
In steady state the transverse force vanishes, $qE_y-qv_xB=0$. With $J_x=nqv_x$, $E_y/J_x=-\rho_{xy}=\frac{B}{nq}$. Electrons ($q=-e$) give $\rho_{xy}=+\frac{B}{ne}$ and holes ($q=+e$) give $-\frac{B}{ne}$, so the sign of the Hall voltage identifies the carriers.

# A.19 Chapter 27: Superconductivity and Topological Matter
[prob 27.1 B]
=>
$\Phi_0=2.068\times10^{-15}\u{Wb}$; charge $2e$ reflects Cooper electron pairs.
[prob 27.2 B]
=>
Al: $\Delta(0)=0.18\u{meV}$; Nb: $\Delta(0)=1.41\u{meV}$.
[prob 27.3 U]
=>
With the voltage $V$ split symmetrically and pair charge $2e$, the coupled Schrödinger equations are $i\hbar\dot\psi_1=eV\psi_1+K\psi_2$, $i\hbar\dot\psi_2=-eV\psi_2+K\psi_1$. Inserting $\psi_{1,2}=\sqrt{n_{1,2}}\,e^{i\theta_{1,2}}$ with $\phi=\theta_2-\theta_1$ yields $\dot n_1=\frac{2K}{\hbar}\sqrt{n_1n_2}\sin\phi\implies I=I_c\sin\phi$ and $\dot\phi=\frac{2eV}{\hbar}$.
[prob 27.4 U]
=>
For an electron (charge $-e$), substituting $\psi(x,y)=e^{ik_yy}\chi(x)$ turns $\frac{1}{2m}\left[p_x^2+(\hbar k_y+eBx)^2\right]\chi=E\chi$ into a 1D harmonic oscillator centered at $x_0=-\hbar k_y/(eB)$ with $\omega_c=eB/m$.
[prob 27.5 G]
=>
At $T=0$, $\frac{1}{N(0)V}=\op{arcsinh}(\hbar\omega_D/\Delta)\implies\Delta(0)\approx2\hbar\omega_De^{-1/[N(0)V]}$.
[prob 27.6 G]
=>
Writing $H=\v{d}(\v{k})\cdot\g{\sigma}$, $C=\frac{1}{4\pi}\iint_{\r{BZ}}\h{d}\cdot(\partial_{k_x}\h{d}\times\partial_{k_y}\h{d})\,\dd^2k$ equals $+1$ for $-2<m<0$, $-1$ for $0<m<2$, and $0$ for $|m|>2$.

# A.20 Chapter 28: Nuclear and Particle Physics
[prob 28.1 B]
=>
25% remaining is 2 half-lives $=11{,}460\u{yr}$.
[prob 28.2 B]
=>
$Q=(2.01410+3.01605-4.00260-1.00866)\times931.5\u{MeV}=17.6\u{MeV}$.
[prob 28.3 U]
=>
Setting $\left.\pp BZ\right|_A=0$ yields $Z^*=\frac{A/2}{1+(a_C/4a_A)A^{2/3}}$; Coulomb repulsion grows as $Z^2$, requiring extra neutrons to dilute proton repulsion.
[prob 28.4 U]
=>
$N_2(t)=N_0\frac{\lambda_1}{\lambda_2-\lambda_1}(e^{-\lambda_1t}-e^{-\lambda_2t})$; setting $\dot N_2=0$ gives $t_{\max}=\frac{\ln(\lambda_2/\lambda_1)}{\lambda_2-\lambda_1}$.
[prob 28.5 G]
=>
Overall fermion wavefunction must be antisymmetric; since space, spin, and flavor of $\Delta^{++}$ are all symmetric, a totally antisymmetric color singlet $\frac{1}{\sqrt6}\eps_{abc}u^au^bu^c$ is mandatory.
[prob 28.6 G]
=>
Under parity $P$, angular momentum $\v{J}$ is an axial vector ($\v{J}\to+\v{J}$) while momentum $\v{p}_e$ is polar ($\v{p}_e\to-\v{p}_e$), so $\v{J}\cdot\v{p}_e$ is a pseudoscalar; observing electrons emitted preferentially opposite to $\v{J}$ proved $P$ violation directly.

# A.21 Chapter 29: General Relativity and Black Holes
[prob 29.1 B]
=>
From $r_s=2GM/c^2$, Earth: $8.87\u{mm}$; Sgr A*: $1.23\times10^7\u{km}$.
[prob 29.2 B]
=>
$\frac{\Delta t}{t}\approx\frac{GM_\oplus}{c^2}\left(\frac{1}{R_\oplus}-\frac{1}{R_\oplus+h}\right)=5.29\times10^{-10}\implies+45.7\u{\mu s}$/day.
[prob 29.3 U]
=>
$\Gamma_{\phi\phi}^\theta=-\sin\theta\cos\theta$, $\Gamma_{\theta\phi}^\phi=\cot\theta$, $R_{\theta\theta}=1$, $R_{\phi\phi}=\sin^2\theta$, $R=2/a^2$.
[prob 29.4 U]
=>
$\dv Mt\propto-AT_H^4\propto-M^2M^{-4}=-M^{-2}\implies M^2\,\dd M\propto-\dd t\implies\tau_{\r{evap}}\propto M^3$.
[prob 29.5 G]
=>
Contracting $g^{\mu\nu}\left(R_{\mu\nu}-\frac12Rg_{\mu\nu}\right)=R-2R=-R=\frac{8\pi G}{c^4}T$; substituting $R=-\frac{8\pi G}{c^4}T$ back gives $R_{\mu\nu}=\frac{8\pi G}{c^4}\left(T_{\mu\nu}-\frac12Tg_{\mu\nu}\right)$.
[prob 29.6 G]
=>
Orbiting quadrupole energy loss $P=\frac{32}{5}\frac{G^4}{c^5}\frac{(m_1m_2)^2(m_1+m_2)}{a^5}$ shrinks $a$ via $\dot a/a=-P/|E|$, yielding $\dot P_b=-\frac{192\pi}{5}\left(\frac{2\pi G\M}{c^3P_b}\right)^{5/3}$ with chirp mass $\M=\frac{(m_1m_2)^{3/5}}{(m_1+m_2)^{1/5}}$.

# A.22 Chapter 30: Cosmology
[prob 30.1 B]
=>
$1/H_0=14.0\u{Gyr}$; $\rho_{c,0}=\frac{3H_0^2}{8\pi G}=9.2\times10^{-27}\u{kg/m^3}$.
[prob 30.2 B]
=>
Expansion factor $1+z=7$; $T_{\r{CMB}}(z=6)=7\times2.7255=19.1\u{K}$.
[prob 30.3 U]
=>
$\dot a/a\propto a^{-3(1+w)/2}\implies a(t)\propto t^{2/[3(1+w)]}$ ($w=1/3\implies t^{1/2}$, $w=0\implies t^{2/3}$); for $w=-1$, $H=\text{const}\implies a\propto e^{Ht}$.
[prob 30.4 U]
=>
$\ddot a=0\implies\Omega_m(1+z)^3=2\Omega_\Lambda\implies z_{\r{acc}}=(2\times0.69/0.31)^{1/3}-1\approx0.65$.
[prob 30.5 G]
=>
Varying $S=\int\dd^4x\,a^3\left[\frac12\dot\phi^2-V(\phi)\right]$ gives $\ddot\phi+3H\dot\phi+V'(\phi)=0$; slow-roll requires $\epsilon_V=\frac{M_P^2}{2}(V'/V)^2\ll1$ and $|\eta_V|=M_P^2|V''/V|\ll1$ (with $M_P$ the reduced Planck mass).
[prob 30.6 G]
=>
Because space continues expanding while light is in flight, a photon emitted $13.8\u{Gyr}$ ago originated from a patch of space that has now stretched to $\chi(\infty)\approx46.5\u{Gly}$.

# A.23 Chapter 31: Quantum Field Theory
[prob 31.1 B]
=>
$1\u{GeV}=1.602\times10^{-10}\u{J}=1.783\times10^{-27}\u{kg}=5.068\u{fm^{-1}}=1.160\times10^{13}\u{K}$.
[prob 31.2 B]
=>
$\partial_\mu(\bar\psi\gamma^\mu\psi)=(\partial_\mu\bar\psi)\gamma^\mu\psi+\bar\psi\gamma^\mu\partial_\mu\psi=(im\bar\psi)\psi+\bar\psi(-im\psi)=0$.
[prob 31.3 U]
=>
$\H=\frac12[\pi^2+(\nabla\phi)^2+m^2\phi^2]$; substituting mode expansion and normal-ordering discards the zero-point constant, giving $\hat H=\int\frac{\dd^3p}{(2\pi)^3}E_{\v{p}}\,a_{\v{p}}^\dagger a_{\v{p}}$.
[prob 31.4 U]
=>
Using $\{\gamma^\mu,\gamma^\nu\}=2\eta^{\mu\nu}$ and cyclicity of trace: $\Tr[\gamma^\mu\gamma^\nu]=\frac12\Tr[\{\gamma^\mu,\gamma^\nu\}]=4\eta^{\mu\nu}$; pushing $\gamma^\mu$ cyclically past $\gamma^\nu,\gamma^\rho,\gamma^\sigma$ proves the 4-gamma identity.
[prob 31.5 G]
=>
Dimensional regularization gives
$$ I=\frac{\Gamma(1-d/2)}{(4\pi)^{d/2}}(m^2)^{d/2-1}=-\frac{m^2}{16\pi^2}\left[\frac2\epsilon-\gamma_E+1+\ln\frac{4\pi\mu^2}{m^2}\right]+\O(\epsilon), $$
where the scale $\mu$ is introduced to keep the coupling dimensionless.
[prob 31.6 G]
=>
$\alpha(\mu)=\frac{\alpha_0}{1-\frac{2\alpha_0}{3\pi}\ln(\mu/\mu_0)}$ diverges at $\mu_L=m_e\exp\!\left(\frac{3\pi}{2\alpha_0}\right)\sim10^{277}\u{GeV}$.

# A.24 Chapter 32: Gauge Theories and the Standard Model
[prob 32.1 B]
=>
Quarks ($u,c,t$: $+2/3$; $d,s,b$: $-1/3$, spin 1/2); Leptons ($e,\mu,\tau$: $-1$; $\nu_e,\nu_\mu,\nu_\tau$: $0$, spin 1/2); Bosons ($\gamma,g,Z^0$: $0$; $W^\pm$: $\pm1$, spin 1); Higgs ($H$: $0$, spin 0).
[prob 32.2 B]
=>
$\ell_P=1.616\times10^{-35}\u{m}$, $m_P=2.176\times10^{-8}\u{kg}$, $E_P=1.221\times10^{19}\u{GeV}$.
[prob 32.3 U]
=>
$m_W=m_Z\cos\theta_W=80.0\u{GeV}$; $G_F=1.17\times10^{-5}\u{GeV^{-2}}$.
[prob 32.4 U]
=>
Evolving $|\nu_\alpha(t)\rangle=\cos\theta\,e^{-iE_1t}|\nu_1\rangle+\sin\theta\,e^{-iE_2t}|\nu_2\rangle$ with $E_2-E_1\approx\frac{\Delta m^2}{2E}$ and $t\approx L$ yields $|\langle\nu_\alpha|\nu_\alpha(L)\rangle|^2=1-\sin^2(2\theta)\sin^2\!\left(\frac{\Delta m^2L}{4E}\right)$.
[prob 32.5 G]
=>
Expanding in unitary gauge:
$$ \L=\tfrac12(\partial_\mu h)^2-\lambda v^2h^2-\tfrac14F_{\mu\nu}F^{\mu\nu}+\tfrac12q^2v^2A_\mu A^\mu+q^2vh\,A_\mu A^\mu+\tfrac12q^2h^2A_\mu A^\mu-\lambda vh^3-\tfrac14\lambda h^4, $$
giving $m_A=qv$ and $m_h=\sqrt{2\lambda}\,v$.
[prob 32.6 G]
=>
$\frac{11}{3}(3)-\frac43\left(\frac12\right)n_f=11-\frac23n_f>0\iff n_f<16.5\implies n_f\le16$.


---

📡 daily picks: [https://194-242-56-10.sslip.io/m/gh](https://194-242-56-10.sslip.io/m/gh)
