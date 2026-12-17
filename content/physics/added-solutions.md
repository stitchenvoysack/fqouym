% Solutions written for the web edition. The printed book gives no solutions for these 33 problems.
[prob 33.1]
=>
$\sigma=\frac{mg}{A}=\frac{2000\times9.81}{2\times10^{-4}}=98.1\u{MPa}$; $\eps=\sigma/E=4.9\times10^{-4}$; $\Delta L=\eps L=4.9\u{mm}$.
[prob 33.2]
=>
Pull a bar along $x$: $\eps_{xx}=\eps$, $\eps_{yy}=\eps_{zz}=-\nu\eps$, $\sigma_{xx}=E\eps$, $\sigma_{yy}=0$. Hooke’s law $\sigma_{ij}=\lambda\eps_{kk}\delta_{ij}+2\mu\eps_{ij}$ then gives
$$ 0=\lambda(1-2\nu)-2\mu\nu,\qquad E=\lambda(1-2\nu)+2\mu=2\mu(1+\nu), $$
$$ \mu=\frac{E}{2(1+\nu)},\qquad\lambda=\frac{E\nu}{(1+\nu)(1-2\nu)}. $$
Therefore $\frac{c_P^2}{c_S^2}=\frac{\lambda+2\mu}{\mu}=\frac{2\nu}{1-2\nu}+2=\frac{2(1-\nu)}{1-2\nu}$.
[prob 33.3]
=>
Write $\v{u}=\nabla\phi+\nabla\times(\psi\h{y})$ up to sign, with potentials that decay into the solid ($z\to-\infty$):
$$ \phi=A\,e^{qz}e^{ik(x-ct)},\quad\psi=B\,e^{sz}e^{ik(x-ct)},\qquad q=k\sqrt{1-c^2/c_P^2},\quad s=k\sqrt{1-c^2/c_S^2}. $$
With $u_x=\partial_x\phi-\partial_z\psi$ and $u_z=\partial_z\phi+\partial_x\psi$, the free surface requires at $z=0$
$$ \sigma_{xz}=0:\ 2ikq\,A-(k^2+s^2)\,B=0,\qquad\sigma_{zz}=0:\ (k^2+s^2)\,A+2iks\,B=0, $$
where the second equation uses $(\lambda+2\mu)(q^2-k^2)=\mu(s^2-k^2)$. A non-zero solution needs $(k^2+s^2)^2=4k^2qs$, which is the Rayleigh equation
$$ \left(2-\frac{c^2}{c_S^2}\right)^2=4\sqrt{1-\frac{c^2}{c_P^2}}\sqrt{1-\frac{c^2}{c_S^2}}. $$
The frequency has dropped out, so Rayleigh waves are not dispersive. For $\nu=\frac14$, $c_P^2=3c_S^2$. Setting $\zeta=c^2/c_S^2$ and squaring,
$$ 3\zeta^3-24\zeta^2+56\zeta-32=(\zeta-4)(3\zeta^2-12\zeta+8)=0. $$
The only root with $\zeta<1$ is $\zeta=2-\frac{2}{\sqrt3}=0.8453$, so $c_R=\sqrt{0.8453}\,c_S=0.9194\,c_S$.
[prob 34.1]
=>
$f=\frac{c_s}{2\pi}\sqrt{\frac{A}{VL}}=\frac{343}{2\pi}\sqrt{\frac{\pi(0.010)^2}{(10^{-3})(0.050)}}=137\u{Hz}$.
[prob 34.2]
=>
Across the shock, conservation of mass, momentum and total enthalpy in an ideal gas read
$$ \frac{p_1M_1}{\sqrt{T_1}}=\frac{p_2M_2}{\sqrt{T_2}},\qquad p_1(1+\gamma M_1^2)=p_2(1+\gamma M_2^2),\qquad T_1\left(1+\tfrac{\gamma-1}{2}M_1^2\right)=T_2\left(1+\tfrac{\gamma-1}{2}M_2^2\right). $$
Eliminating $p$ and $T$ shows that $M^2\left(1+\frac{\gamma-1}{2}M^2\right)/(1+\gamma M^2)^2$ has the same value on both sides. This is quadratic in $M_2^2$; besides the trivial root $M_2=M_1$ it gives
$$ M_2^2=\frac{1+\frac{\gamma-1}{2}M_1^2}{\gamma M_1^2-\frac{\gamma-1}{2}}\ \xrightarrow{\,M_1\to\infty\,}\ \frac{\gamma-1}{2\gamma}. $$
For $\gamma=1.4$: $M_2\to\sqrt{0.4/2.8}=0.378$.
[prob 34.3]
=>
Let $\beta=\sqrt{1-M_\infty^2}$ and consider a thin airfoil $y=f(x)$ in a stream $U$. The linearized boundary condition is $\phi_y(x,0)=Uf'(x)$ and the pressure coefficient is $C_p=-2\phi_x/U$.
Stretch the vertical coordinate, $Y=\beta y$, and define $\phi(x,y)=\frac1\beta\Phi(x,Y)$. Then
$$ \beta^2\phi_{xx}+\phi_{yy}=\beta\,(\Phi_{xx}+\Phi_{YY})=0,\qquad\phi_y(x,0)=\Phi_Y(x,0)=Uf'(x). $$
So $\Phi$ is the incompressible potential of the *same* airfoil, with pressure coefficient $C_{p,0}=-2\Phi_x/U$. Hence
$$ C_p=-\frac{2\phi_x}{U}=\frac1\beta\left(-\frac{2\Phi_x}{U}\right)=\frac{C_{p,0}}{\sqrt{1-M_\infty^2}}. $$
[prob 35.1]
=>
$\lambda_D=\sqrt{\frac{\eps_0\kB T_e}{n_0e^2}}=7.4\times10^{-5}\u{m}=74\u{\mu m}$; $f_{pe}=\frac{1}{2\pi}\sqrt{\frac{n_0e^2}{\eps_0m_e}}=8.98\times10^{10}\u{Hz}=89.8\u{GHz}$.
[prob 35.2]
=>
The identity $\frac12\nabla(\v{B}\cdot\v{B})=(\v{B}\cdot\nabla)\v{B}+\v{B}\times(\nabla\times\v{B})$ rearranges to
$$ \v{J}\times\v{B}=\frac{1}{\mu_0}(\nabla\times\v{B})\times\v{B}=-\nabla\left(\frac{B^2}{2\mu_0}\right)+\frac{1}{\mu_0}(\v{B}\cdot\nabla)\v{B}. $$
The first term acts like a pressure and adds to $-\nabla p$. The ratio of the two pressures is $\beta=\frac{p}{B^2/2\mu_0}$: the plasma moves the field when $\beta\gg1$, and the field confines the plasma when $\beta\ll1$.
For the second term, write $\v{B}=B\h{b}$ with arc length $\ell$ along the line and curvature radius $R_c$: $(\v{B}\cdot\nabla)\v{B}=\frac{B^2}{R_c}\h{n}+\h{b}\,\partial_\ell\left(\frac{B^2}{2}\right)$. The part along $\h{b}$ cancels the pressure gradient along the line, and what is left is a tension $B^2/\mu_0$ per unit area pulling toward the center of curvature.
[prob 35.3]
=>
Perturb with $e^{i(\v{k}\cdot\v{r}-\omega t)}$ and take the shear polarization, $\v{v}_1$ perpendicular to both $\v{k}$ and $\v{B}_0$. Then $\nabla\cdot\v{v}_1=0$, so density and pressure are unperturbed, and the induction and momentum equations are
$$ \partial_t\v{B}_1=\nabla\times(\v{v}_1\times\v{B}_0)=B_0\,\partial_z\v{v}_1\ \Rightarrow\ -\omega\v{B}_1=k_zB_0\v{v}_1, $$
$$ \rho_0\,\partial_t\v{v}_1=\frac{1}{\mu_0}(\nabla\times\v{B}_1)\times\v{B}_0=\frac{B_0}{\mu_0}\,\partial_z\v{B}_1\ \Rightarrow\ -\omega\rho_0\v{v}_1=\frac{k_zB_0}{\mu_0}\v{B}_1. $$
(The magnetic-pressure term $\nabla(\v{B}_0\cdot\v{B}_1)$ vanishes because $\v{B}_1\parallel\v{v}_1\perp\v{B}_0$.) Eliminating $\v{B}_1$ gives $\omega^2=k_z^2\frac{B_0^2}{\mu_0\rho_0}=k_z^2v_A^2$. The group velocity points along $\v{B}_0$ for every direction of $\v{k}$.
[prob 36.1]
=>
For the same $B_{21}$, $A_{21}\propto\omega^3\propto\lambda^{-3}$, so the excited state decays spontaneously $(10^{-2}/10^{-9})^3=10^{21}$ times faster at $1\u{nm}$ than at $1\u{cm}$. To hold an inverted population the pump must replace every lost atom, at a power $A_{21}\hbar\omega\propto\omega^4$ per excited atom. That is a factor of about $10^{28}$ more.
[prob 36.2]
=>
The nonlinear polarization $P\propto\chi^{(2)}E_\omega^2$ oscillates as $e^{i[2k(\omega)z-2\omega t]}$ while the second-harmonic wave travels as $e^{i[k(2\omega)z-2\omega t]}$. With an undepleted pump,
$$ \dv{E_{2\omega}}{z}=i\kappa E_\omega^2\,e^{-i\,\Delta k\,z}\ \Rightarrow\ I_{2\omega}(L)\propto I_\omega^2L^2\left[\frac{\sin(\Delta k\,L/2)}{\Delta k\,L/2}\right]^2,\qquad\Delta k=k(2\omega)-2k(\omega). $$
The output grows as $L^2$ only when $\Delta k=0$; otherwise it oscillates with coherence length $\pi/|\Delta k|$. Since $k=n\omega/c$, phase matching means $n(2\omega)=n(\omega)$, which normal dispersion ($n$ rising with $\omega$) forbids for waves of the same polarization.
In a negative uniaxial crystal the pump can be an ordinary wave and the harmonic an extraordinary wave, whose index depends on the angle $\theta$ to the optic axis. Choosing $n_e(2\omega,\theta_m)=n_o(\omega)$ gives
$$ \sin^2\theta_m=\frac{n_o(\omega)^{-2}-n_o(2\omega)^{-2}}{n_e(2\omega)^{-2}-n_o(2\omega)^{-2}}. $$
[prob 36.3]
=>
At resonance $|e,n\rangle$ and $|g,n+1\rangle$ have the same uncoupled energy, $E_0=\left(n+\frac12\right)\hbar\omega$ (leaving out the cavity’s zero-point energy). The coupling $\hbar g(\hat a\,\sigma_++\hat a^\dagger\sigma_-)$ connects them with matrix element $\hbar g\sqrt{n+1}$:
$$ H_n=\begin{pmatrix}E_0&\hbar g\sqrt{n+1}\\\hbar g\sqrt{n+1}&E_0\end{pmatrix}, $$
$$ E_\pm=\left(n+\tfrac12\right)\hbar\omega\pm\hbar g\sqrt{n+1},\quad|\pm,n\rangle=\tfrac{1}{\sqrt2}\left(|e,n\rangle\pm|g,n+1\rangle\right). $$
An atom that starts in $|e,n\rangle$ stays excited with probability $\cos^2(g\sqrt{n+1}\,t)$, which oscillates at $2g\sqrt{n+1}$. Even for an empty cavity ($n=0$) this is non-zero: the vacuum Rabi frequency $2g$.
[prob 37.1]
=>
$r_s=2GM/c^2=1.4\times2.95\u{km}=4.13\u{km}$; $v_{\r{esc}}=c\sqrt{r_s/R}=0.64c=1.93\times10^8\u{m/s}$ (Newtonian formula); $\bar\rho=\frac{M}{\frac43\pi R^3}=6.6\times10^{17}\u{kg/m^3}$, more than twice nuclear density.
[prob 37.2]
=>
Hydrostatic equilibrium $\dv Pr=-\frac{Gm\rho}{r^2}$ and $\dv mr=4\pi r^2\rho$ combine into
$$ \frac{1}{r^2}\dv{}r\left(\frac{r^2}{\rho}\dv Pr\right)=-4\pi G\rho. $$
Put $\rho=\rho_c\theta^n$. Then $P=K\rho_c^{1+1/n}\theta^{n+1}$ and $\frac1\rho\dv Pr=(n+1)K\rho_c^{1/n}\dv\theta r$. With $r=a\xi$ and $a^2=\frac{(n+1)K\rho_c^{1/n-1}}{4\pi G}$ all constants cancel:
$$ \frac{1}{\xi^2}\dv{}\xi\left(\xi^2\dv\theta\xi\right)=-\theta^n,\qquad\theta(0)=1,\ \theta'(0)=0. $$
For $n=1$ let $\chi=\xi\theta$. The equation becomes $\chi''=-\chi$, and regularity at the center selects $\chi=\sin\xi$, so $\theta=\sin\xi/\xi$. The surface is at $\xi=\pi$, giving $R=\pi a=\pi\sqrt{\frac{K}{2\pi G}}$ whatever the mass.
[prob 37.3]
=>
With $m_P=\sqrt{\hbar c/G}$,
$$ N_{\max}\sim\frac{M_{\r{Ch}}}{m_p}\sim\frac{m_P^3}{m_p^3}=\left(\frac{\hbar c}{Gm_p^2}\right)^{3/2}=\alpha_G^{-3/2}=(5.9\times10^{-39})^{-3/2}\approx2\times10^{57}. $$
The scaling itself comes from comparing energies per nucleon in a relativistic degenerate star, $\hbar cN^{1/3}/R$ against $GNm_p^2/R$. Both fall as $1/R$, so once $N^{2/3}>\hbar c/(Gm_p^2)$ no radius is stable.
[prob 38.1]
=>
$V=\frac{\kB T}{e}\ln\frac{[\r{K^+}]_{\r{out}}}{[\r{K^+}]_{\r{in}}}=(26.7\u{mV})\ln\frac{5}{140}=-89\u{mV}$ (inside relative to outside).
[prob 38.2]
=>
A tension $f$ gives each segment the energy $-fb\cos\theta$. With $x=fb/\kB T$ the segments are independent, so $Z=z_1^N$ with
$$ z_1=\int_0^{2\pi}\dd\phi\int_0^\pi e^{x\cos\theta}\sin\theta\,\dd\theta=\frac{4\pi\sinh x}{x},\qquad R=\kB T\pp{\ln Z}f=Nb\left[\coth x-\frac1x\right]. $$
At small force $\coth x-\frac1x\approx\frac x3$, so the chain is a linear spring, $R\approx\frac{Nb^2}{3\kB T}f$. At large force $R\approx Nb\left(1-\frac{\kB T}{fb}\right)$ approaches full extension.
[prob 38.3]
=>
$$ \pp{}R\left[\frac{R^2}{Nb^2}+v\frac{N^2}{R^d}\right]=\frac{2R}{Nb^2}-\frac{d\,vN^2}{R^{d+1}}=0\ \Rightarrow\ R^{d+2}=\frac d2\,v\,b^2N^3\ \Rightarrow\ R\sim N^{3/(d+2)}. $$
So $\nu_F=1$, $\frac34$, $\frac35$, $\frac12$ in $d=1,2,3,4$. For an ideal chain, $R\sim N^{1/2}$, the interaction term scales as $N^{2-d/2}$. It stops growing with $N$ at $d=4$, so for $d\ge4$ the chain is Gaussian and $\nu=\frac12$.
[prob 39.1]
=>
$$ \begin{pmatrix}x_{n+1}\\v_{n+1}\end{pmatrix}=\begin{pmatrix}1&\Delta t\\-\omega^2\Delta t&1\end{pmatrix}\begin{pmatrix}x_n\\v_n\end{pmatrix},\qquad\det=1+\omega^2\Delta t^2>1. $$
Phase-space area should be conserved (Liouville), but here it grows at every step. The energy does too: $v_{n+1}^2+\omega^2x_{n+1}^2=(1+\omega^2\Delta t^2)(v_n^2+\omega^2x_n^2)$, so after a time $t$ it has grown by about $e^{\omega^2t\,\Delta t}$. Using the updated velocity in the position step (symplectic Euler) makes the determinant exactly 1.
[prob 39.2]
=>
Let $\hat A=\frac{\Delta t}{2\hbar}\hat H$, which is Hermitian. Its eigenvalues are real, so $1\pm i\hat A$ is invertible, and
$$ \hat U_{\r{CN}}^\dagger\hat U_{\r{CN}}=(1+i\hat A)(1-i\hat A)^{-1}(1+i\hat A)^{-1}(1-i\hat A)=\hat I, $$
because all four factors are functions of $\hat A$ and commute. An eigenstate with eigenvalue $a$ is multiplied by the pure phase $\frac{1-ia}{1+ia}=e^{-2i\arctan a}$, which agrees with the exact $e^{-2ia}$ through second order in $\Delta t$.
[prob 39.3]
=>
Take $\Delta E=E(\sigma')-E(\sigma)\ge0$ (otherwise swap the two states). Then
$$ \pi(\sigma)P(\sigma\to\sigma')=\frac{e^{-\beta E(\sigma)}}{Z}\,g\,e^{-\beta[E(\sigma')-E(\sigma)]}=\frac{e^{-\beta E(\sigma')}}{Z}\,g\cdot1=\pi(\sigma')P(\sigma'\to\sigma), $$
using $g(\sigma\to\sigma')=g(\sigma'\to\sigma)=g$ and acceptance probability 1 for the downhill move. Summing over $\sigma$ gives $\sum_\sigma\pi(\sigma)P(\sigma\to\sigma')=\pi(\sigma')$, so $\pi$ is stationary. The partition function $Z$ is never needed.
[prob 40.1]
=>
$\alpha\wedge\beta=-8\,\dd x\wedge\dd y+2\,\dd x\wedge\dd z+3\,\dd y\wedge\dd x+3\,\dd y\wedge\dd z=3\,\dd y\wedge\dd z-2\,\dd z\wedge\dd x-11\,\dd x\wedge\dd y$. The coefficients are those of the cross product $(2,3,0)\times(1,-4,1)=(3,-2,-11)$.
[prob 40.2]
=>
**0-form:** $\dd f=\partial_xf\,\dd x+\partial_yf\,\dd y+\partial_zf\,\dd z$, whose components are $\nabla f$.
**1-form** $\alpha=A_x\,\dd x+A_y\,\dd y+A_z\,\dd z$, using $\dd x\wedge\dd x=0$ and $\dd y\wedge\dd x=-\dd x\wedge\dd y$:
$$ \dd\alpha=(\partial_yA_z-\partial_zA_y)\,\dd y\wedge\dd z+(\partial_zA_x-\partial_xA_z)\,\dd z\wedge\dd x+(\partial_xA_y-\partial_yA_x)\,\dd x\wedge\dd y\ \leftrightarrow\ \nabla\times\v{A}. $$
**2-form** $\beta=B_x\,\dd y\wedge\dd z+B_y\,\dd z\wedge\dd x+B_z\,\dd x\wedge\dd y$: $\dd\beta=(\partial_xB_x+\partial_yB_y+\partial_zB_z)\,\dd x\wedge\dd y\wedge\dd z\leftrightarrow\nabla\cdot\v{B}$.
In general $\dd^2\omega$ contains $\partial_i\partial_j\,\dd x^i\wedge\dd x^j$, a symmetric symbol contracted with an antisymmetric one, so $\dd^2=0$. In vector language: $\nabla\times\nabla f=\v{0}$ and $\nabla\cdot(\nabla\times\v{A})=0$.
[prob 40.3]
=>
The quadrupole operator is a rank-2 spherical tensor, so
$$ \langle\tfrac12,m'|\hat Q_q^{(2)}|\tfrac12,m\rangle\propto\langle\tfrac12,m;2,q|\tfrac12,m'\rangle. $$
Adding angular momenta $\frac12$ and $2$ gives only $\frac32$ and $\frac52$, never $\frac12$. The Clebsch–Gordan coefficient is therefore zero for all $m$, $q$, $m'$, whatever the internal structure of the particle. The same argument shows that a state of spin $j$ can have multipole moments only up to rank $k=2j$; the first spin that allows a quadrupole moment is $j=1$, as in the deuteron.
[prob 41.1]
=>
Different gamma matrices anticommute, so moving the second set of factors into place costs $3+2+1=6$ sign changes:
$$ (\gamma^0\gamma^1\gamma^2\gamma^3)^2=(-1)^6(\gamma^0)^2(\gamma^1)^2(\gamma^2)^2(\gamma^3)^2=\eta^{00}\eta^{11}\eta^{22}\eta^{33}\,I=-I $$
in either signature. Hence $(\gamma^5)^2=i^2(-I)=I$. For the second identity, move $\gamma^\mu$ through $\gamma^0\gamma^1\gamma^2\gamma^3$: it commutes with one factor (itself) and anticommutes with the other three, so $\gamma^\mu\gamma^5=(-1)^3\gamma^5\gamma^\mu$ and $\{\gamma^5,\gamma^\mu\}=0$.
[prob 41.2]
=>
From $\sigma_i\sigma_j=\delta_{ij}+i\eps_{ijk}\sigma_k$, contraction with $a_ib_j$ gives $(\g{\sigma}\cdot\v{a})(\g{\sigma}\cdot\v{b})=\v{a}\cdot\v{b}+i\g{\sigma}\cdot(\v{a}\times\v{b})$, valid even when the components of $\v{a}$ and $\v{b}$ do not commute, provided their order is kept.
For $\g{\pi}=\v{p}-q\v{A}$ with $\v{p}=-i\hbar\nabla$ the cross product does not vanish. Acting on $\psi$,
$$ (\g{\pi}\times\g{\pi})\psi=i\hbar q\left[\nabla\times(\v{A}\psi)+\v{A}\times\nabla\psi\right]=i\hbar q\,(\nabla\times\v{A})\psi=i\hbar q\,\v{B}\psi. $$
$$ \frac{(\g{\sigma}\cdot\g{\pi})^2}{2m}=\frac{(\v{p}-q\v{A})^2}{2m}-\frac{q\hbar}{2m}\g{\sigma}\cdot\v{B}. $$
With $\v{S}=\frac\hbar2\g{\sigma}$ the last term is $-g\frac{q}{2m}\v{S}\cdot\v{B}$ with $g=2$.
[prob 41.3]
=>
Beyond the step the momentum satisfies $p'^2c^2=(E-V_0)^2-m^2c^4$. For $E<V_0<E+mc^2$ this is negative or below threshold and the wave decays, as in ordinary tunneling. Once $V_0>E+mc^2$ it is positive again: the wave propagates, but in the *negative-energy* continuum, which the step has lifted up to the electron’s energy.
Its group velocity is $\dv E{p'}=\frac{p'c^2}{E-V_0}$, so a wave moving to the right has $p'=-|p'|$. Matching the upper and lower spinor components at the step gives
$$ \kappa=\frac{|p'|}{p}\,\frac{E+mc^2}{V_0-E-mc^2},\qquad R=\left(\frac{1-\kappa}{1+\kappa}\right)^2,\qquad T=\frac{4\kappa}{(1+\kappa)^2}>0,\qquad R+T=1. $$
As $V_0\to\infty$, $T\to\frac{2pc}{E+pc}$, which does not go to zero: a higher barrier is no more opaque.
A single-particle picture cannot explain this. The states behind the step are the filled Dirac sea raised by $V_0$; a vacancy in it is a positron, for which the step is attractive. A step higher than $2mc^2$ has enough energy to create pairs, sending electrons to the left and positrons to the right, and the transmitted current is carried by these positrons. This requires the potential to rise within about a Compton wavelength, that is, a field near the Schwinger value $m^2c^3/(e\hbar)\approx1.3\times10^{18}\u{V/m}$.
[prob 42.1]
=>
$[S]=0$ requires $[\L]=M^4$. From $(\partial\phi)^2$: $[\phi]=M^1$. From $\bar\psi i\gamma^\mu\partial_\mu\psi$: $[\psi]=M^{3/2}$. From $F_{\mu\nu}F^{\mu\nu}$: $[A_\mu]=M^1$. From $G_F(\bar\psi\psi)(\bar\psi\psi)$: $[G_F]=M^{4-6}=M^{-2}$, which signals an effective theory that fails near $G_F^{-1/2}\approx300\u{GeV}$.
[prob 42.2]
=>
Write every field as a left-handed Weyl fermion, with $Y=Q-T_3$ and right-handed fields replaced by their conjugates:
[table] One generation of left-handed fields.
| Field | Number of states | $Y$ | Contribution to $\sum Y$ | Contribution to $\sum Y^3$ |
| $(u,d)_L$ | $3\times2=6$ | $+\frac16$ | $+1$ | $+\frac{1}{36}$ |
| $u_R^c$ | $3$ | $-\frac23$ | $-2$ | $-\frac{32}{36}$ |
| $d_R^c$ | $3$ | $+\frac13$ | $+1$ | $+\frac{4}{36}$ |
| $(\nu,e)_L$ | $2$ | $-\frac12$ | $-1$ | $-\frac{9}{36}$ |
| $e_R^c$ | $1$ | $+1$ | $+1$ | $+\frac{36}{36}$ |
Both columns add to zero. The cancellation happens between quarks and leptons and needs exactly three colors.
[prob 42.3]
=>
A static solution obeys $\phi''=m^2\sin\phi$. Let $u=m(x-x_0)$ and $\phi=4\arctan e^u$. Then $\sin\frac\phi2=\r{sech}\,u$ and $\cos\frac\phi2=-\tanh u$, so
$$ \phi'=\frac{4m\,e^u}{1+e^{2u}}=2m\,\r{sech}\,u,\qquad\phi''=-2m^2\,\r{sech}\,u\tanh u=m^2\cdot2\sin\tfrac\phi2\cos\tfrac\phi2=m^2\sin\phi. $$
Since $\arctan e^u$ runs from $0$ to $\frac\pi2$, $\phi$ runs from $0$ to $2\pi$ and $Q=\frac{1}{2\pi}(2\pi-0)=1$. The equation is Lorentz invariant, so replacing $x-x_0$ by $\frac{x-x_0-vt}{\sqrt{1-v^2}}$ gives moving solitons with the same charge.
[prob 43.1]
=>
$t_P=\sqrt{\frac{(1.0546\times10^{-34})(6.674\times10^{-11})}{(2.998\times10^8)^5}}=5.39\times10^{-44}\u{s}$; $T_P=\frac{m_Pc^2}{\kB}=\frac{1.956\times10^9\u{J}}{1.381\times10^{-23}\u{J/K}}=1.42\times10^{32}\u{K}$.
[prob 43.2]
=>
In natural units $[S]=0$ and $[\dd^Dx]=M^{-D}$. The metric is dimensionless and $R$ contains two derivatives, so $[R]=M^2$. Hence $[G_D^{-1}]=M^{D-2}$ and $[\kappa]=[\sqrt{G_D}]=M^{(2-D)/2}$.
Expanding $g_{\mu\nu}=\eta_{\mu\nu}+\kappa h_{\mu\nu}$, each extra graviton costs a factor $\kappa$ and each loop a factor $\kappa^2$. For $D>2$ the dimensionless expansion parameter is $\kappa^2E^{D-2}$, which grows with energy. Every loop order then needs new counterterms with more derivatives, $R^2$, $R^3$ and so on, so by power counting the theory is non-renormalizable.
[prob 43.3]
=>
The length of a curve $x(z)$ is $\int\frac Lz\sqrt{1+x'^2}\,\dd z$. Since $x$ itself does not appear, $\frac{x'}{z\sqrt{1+x'^2}}=\frac{1}{z_*}$ is constant, so $x'=\frac{z}{\sqrt{z_*^2-z^2}}$. This integrates to the semicircle $x^2+z^2=z_*^2$ with $z_*=\ell/2$. Parametrize it by $x=\frac\ell2\cos\theta$, $z=\frac\ell2\sin\theta$, with the cutoff $z=\epsilon$ at $\theta_\epsilon\approx2\epsilon/\ell$:
$$ \text{Length}=L\int_{\theta_\epsilon}^{\pi-\theta_\epsilon}\frac{\dd\theta}{\sin\theta}=2L\ln\cot\frac{\theta_\epsilon}{2}\approx2L\ln\frac\ell\epsilon. $$
$$ S(\ell)=\frac{\text{Length}}{4G_N}=\frac{L}{2G_N}\ln\frac\ell\epsilon=\frac c3\ln\frac\ell\epsilon,\qquad c=\frac{3L}{2G_N}. $$
