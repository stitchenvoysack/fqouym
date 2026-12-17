# Definitions

## Sets and relations
Set @1: A collection of distinct objects, in no particular order. $A=\{2,3,5\}$ lists the elements; $A=\{x\in\mathbb N : x\text{ is prime}\}$ gives a rule. Two sets are equal when each contains the other.
Power set @1: $\mathcal P(A)$, the set of all subsets of $A$. If $|A|=n$ then $|\mathcal P(A)|=2^n$, of which $2^n-1$ are proper subsets.
De Morgan’s laws @1: The complement of a union is the intersection of the complements, and the other way round: $(A\cup B)^c=A^c\cap B^c$ and $(A\cap B)^c=A^c\cup B^c$.
Inclusion–exclusion @1: $|A\cup B|=|A|+|B|-|A\cap B|$. For $n$ sets, add the sizes, subtract the pairwise intersections, add the triple ones, and so on.
Equivalence relation @1: A relation that is reflexive, symmetric and transitive. Its classes $[a]=\{x : x\sim a\}$ cut the set into pieces that do not overlap.
Bell number @1: $B_n$, the number of ways to partition a set of $n$ elements, and so the number of equivalence relations on it: $1, 2, 5, 15, 52$ for $n=1,\dots,5$.
Injective, surjective, bijective @1: Injective: different inputs have different outputs. Surjective: every element of the codomain is reached. Bijective: both, which is exactly when the function has an inverse.
Binary relation @1: Any subset of $A\times B$. Since $|A\times B|=|A||B|$, a set of $n$ elements carries $2^{n^2}$ relations.

## Algebra
Complex number @2: $z=a+bi$ with $i^2=-1$. Its modulus is $|z|=\sqrt{a^2+b^2}$, its conjugate $\bar z=a-bi$, and its polar form $z=|z|e^{i\theta}$.
Triangle inequality @2: $\bigl||z_1|-|z_2|\bigr|\le|z_1+z_2|\le|z_1|+|z_2|$. The right side is an equality when $z_1$ and $z_2$ point the same way.
De Moivre’s theorem @2: $(\cos\theta+i\sin\theta)^n=\cos n\theta+i\sin n\theta$ for every integer $n$. It gives the $n$-th roots of unity $e^{2\pi ik/n}$.
Vieta’s formulas @2: If $ax^2+bx+c=0$ has roots $\alpha$ and $\beta$, then $\alpha+\beta=-\frac ba$ and $\alpha\beta=\frac ca$.
Discriminant @2: $D=b^2-4ac$. A real quadratic has two real roots if $D>0$, one repeated root if $D=0$, and a conjugate pair if $D<0$.
Sign chart (wavy curve) @2: A way to solve rational inequalities. Mark the zeros of numerator and denominator on a line, then change sign at each one of odd multiplicity.
Resultant @2: The determinant of the Sylvester matrix of two polynomials. It is zero exactly when the polynomials have a common complex root.

## Counting and series
Mathematical induction @3: To prove $P(n)$ for all $n\ge n_0$, prove $P(n_0)$, then prove that $P(k)$ implies $P(k+1)$. Strong induction may use all of $P(n_0),\dots,P(k)$.
Binomial theorem @3: $(x+y)^n=\sum_{k=0}^n\binom nk x^{n-k}y^k$. The coefficient $\binom nk$ counts the ways to choose which $k$ factors supply a $y$.
Vandermonde’s identity @3: $\sum_{k=0}^r\binom mk\binom n{r-k}=\binom{m+n}r$. Compare the coefficients of $z^r$ in $(1+z)^m(1+z)^n=(1+z)^{m+n}$.
Derangement @3: A permutation that leaves nothing in its place. There are $D_n=n!\sum_{k=0}^n\frac{(-1)^k}{k!}\approx\frac{n!}e$ of them: $D_3=2$, $D_4=9$, $D_5=44$.
Telescoping sum @3: A sum of differences $u_k-u_{k+1}$ in which everything but the ends cancels, such as $\sum_{k=1}^n\frac1{k(k+1)}=1-\frac1{n+1}$.
AM–GM–HM inequality @3: For positive numbers, harmonic mean $\le$ geometric mean $\le$ arithmetic mean. They are equal only when all the numbers are equal.
Generating function @3: The power series $G(z)=\sum a_nz^n$ that stores a sequence in its coefficients. Multiplying two of them convolves the sequences.

## Linear algebra
Determinant @4: The factor by which a square matrix scales volume, negative if it flips orientation. $\det(AB)=\det A\det B$, and $A$ is invertible exactly when $\det A\ne0$.
Adjugate @4: The transpose of the cofactor matrix. It satisfies $A\operatorname{adj}(A)=\det(A)I$, so $A^{-1}=\frac1{\det A}\operatorname{adj}(A)$ when $\det A\ne0$.
Cayley–Hamilton theorem @4: Every square matrix satisfies its own characteristic equation: if $p(\lambda)=\det(\lambda I-A)$ then $p(A)=0$.
Schur complement @4: $D-CA^{-1}B$, what is left of the block $D$ after eliminating with an invertible block $A$.
Symmetric and skew-symmetric parts @4: Every square matrix is $A=\frac12(A+A^\top)+\frac12(A-A^\top)$, a symmetric matrix plus a skew-symmetric one, in only one way.
Rank–nullity theorem @14: For an $m\times n$ matrix, $\operatorname{rank}A+\dim N(A)=n$. Each input dimension is either kept or sent to zero.
Spectral theorem @14: A real symmetric matrix has real eigenvalues and an orthonormal basis of eigenvectors: $S=Q\Lambda Q^\top$.
Singular value decomposition @14: $A=U\Sigma V^\top$ with $U$ and $V$ orthogonal and $\Sigma$ diagonal with entries $\sigma_1\ge\sigma_2\ge\dots\ge0$. Every real matrix has one.

## Geometry
Conic section @5: The points whose distance to a focus is $e$ times their distance to a line. Ellipse for $0<e<1$, parabola for $e=1$, hyperbola for $e>1$.
Director circle @5: The points from which the two tangents to a conic are perpendicular. For $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ it is $x^2+y^2=a^2+b^2$.
Joachimsthal’s notation @5: For a conic $S=0$ and a point $P_1$: the tangent at $P_1$ is $T=0$, the pair of tangents from it $SS_1=T^2$, and the chord with midpoint $P_1$ is $T=S_1$.
Euler line @5: The line through circumcentre $O$, centroid $G$ and orthocentre $H$ of a triangle that is not equilateral. $G$ divides $OH$ in the ratio $1:2$, so $H=3G-2O$ in vectors.
Direction cosines @9: The cosines $l,m,n$ of the angles a vector makes with the three axes. They satisfy $l^2+m^2+n^2=1$.
Dot product @9: $\mathbf a\cdot\mathbf b=|\mathbf a||\mathbf b|\cos\theta$. It is zero exactly when the vectors are perpendicular (or one of them is zero).
Cross product @9: $\mathbf a\times\mathbf b$, perpendicular to both vectors, with length $|\mathbf a||\mathbf b|\sin\theta$, the area of their parallelogram.
Scalar triple product @9: $(\mathbf a\times\mathbf b)\cdot\mathbf c$, the signed volume of the parallelepiped on three vectors.
Skew lines @9: Two lines in space that neither meet nor run parallel.

## Calculus
Limit @6: $\lim_{x\to a}f(x)=L$ means $f(x)$ can be kept as close to $L$ as you like by keeping $x$ close enough to $a$. The limits from left and right must agree.
Sandwich theorem @6: If $g\le f\le h$ near $a$, and $g$ and $h$ both tend to $L$, then so does $f$. This is how $\lim_{x\to0}\frac{\sin x}x=1$ is proved.
Continuity @6: $f$ is continuous at $a$ if $\lim_{x\to a}f(x)=f(a)$.
Differentiability @6: $f$ is differentiable at $a$ if $\frac{f(a+h)-f(a)}h$ has a finite limit as $h\to0$. It is then continuous at $a$. The converse fails, as $|x|$ shows at $0$.
Chain rule @6: $(g\circ f)'(x)=g'(f(x))f'(x)$. For maps between $\mathbb R^n$, the Jacobian matrices multiply.
Mean value theorem @6: If $f$ is continuous on $[a,b]$ and differentiable inside, some $c$ in between has $f'(c)=\frac{f(b)-f(a)}{b-a}$. When $f(a)=f(b)$ this is Rolle’s theorem.
Taylor’s theorem @12: $f(x)$ equals its degree-$n$ Taylor polynomial at $a$ plus a remainder $\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}$, for some $\xi$ between $a$ and $x$.
Weierstrass substitution @7: $t=\tan\frac x2$ turns any rational function of $\sin x$ and $\cos x$ into a rational function of $t$.
Integration by parts @7: $\int u\,dv=uv-\int v\,du$, the product rule in reverse.
Leibniz integral rule @7: How to differentiate an integral whose limits depend on $x$: evaluate the integrand at each limit and multiply by that limit’s derivative.
King’s property @7: $\int_a^bf(x)\,dx=\int_a^bf(a+b-x)\,dx$. Adding the two forms often makes a hard integrand simple.
Integrating factor @7: The function $e^{\int P\,dx}$. Multiplying $y'+Py=Q$ by it turns the left side into a single derivative.

## Trigonometry and Fourier analysis
Radian @8: The angle whose arc is as long as the radius, so $\theta=s/r$ and $2\pi\text{ rad}=360^\circ$. The rule $(\sin x)'=\cos x$ needs $x$ in radians.
Signs by quadrant (ASTC) @8: Going round from the first quadrant: all positive, then only sine, only tangent, only cosine (each with its reciprocal).
Principal values @8: The ranges that make the inverse functions single-valued: $\arcsin x\in[-\frac\pi2,\frac\pi2]$, $\arccos x\in[0,\pi]$, $\arctan x\in(-\frac\pi2,\frac\pi2)$.
Sampling theorem @13: A signal with no frequencies at or above $B$ is determined by its samples if they are taken at a rate of at least $2B$. Sampled more slowly, high frequencies pass for low ones (aliasing).
Bochner’s theorem @13: A continuous kernel $k(x,y)=\psi(x-y)$ is positive definite exactly when $\psi$ is the Fourier transform of a finite non-negative measure.

## Probability and information
Variance @10: $\operatorname{Var}(X)=\mathbb E[(X-\mu)^2]=\mathbb E[X^2]-\mu^2$. Its square root $\sigma$ is the standard deviation.
Combined variance @10: Two groups together have variance $\frac{n_1(\sigma_1^2+d_1^2)+n_2(\sigma_2^2+d_2^2)}{n_1+n_2}$, where $d_i$ is the distance from group mean to overall mean.
Bayes’ theorem @10: $P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)}$. It turns the probability of the evidence given a hypothesis into the probability of the hypothesis given the evidence.
Law of total variance @10: $\operatorname{Var}(X)=\mathbb E[\operatorname{Var}(X\mid Y)]+\operatorname{Var}(\mathbb E[X\mid Y])$: the average spread within groups plus the spread between them.
Moment generating function @10: $M_X(t)=\mathbb E[e^{tX}]$. Its $k$-th derivative at $0$ is $\mathbb E[X^k]$, and for independent variables $M_{X+Y}=M_XM_Y$.
Central limit theorem @15: The mean of $n$ independent copies of a variable with finite variance is nearly normal for large $n$: $\frac{\bar X_n-\mu}{\sigma/\sqrt n}\to\mathcal N(0,1)$ in distribution.
Hoeffding’s inequality @15: The mean of independent bounded variables is unlikely to be far from its expectation. The probability falls exponentially in $nt^2$.
Entropy @15: $H(P)=-\sum P(x)\ln P(x)$, the average surprise of a draw from $P$. It is largest for the uniform distribution.
Kullback–Leibler divergence @15: $D_{\mathrm{KL}}(P\|Q)=\sum P(x)\ln\frac{P(x)}{Q(x)}$, the cost of using $Q$ when the truth is $P$. It is never negative, zero only for $P=Q$, and not symmetric.

## Optimization
Fenchel conjugate @11: $f^*(y)=\sup_x\bigl(y^\top x-f(x)\bigr)$. It gives the Fenchel–Young inequality $f(x)+f^*(y)\ge x^\top y$.
Log-sum-exp trick @11: $\ln\sum e^{z_i}=M+\ln\sum e^{z_i-M}$ with $M=\max z_i$. The largest exponent becomes $0$, so nothing overflows.
Condition number @16: $\kappa=L/\mu$, for a quadratic $\lambda_{\max}/\lambda_{\min}$. When it is large the contours are long and thin, and gradient descent needs about $\kappa$ steps for each constant factor of progress.
KKT conditions @16: What a constrained optimum must satisfy: a stationary Lagrangian, $g_i\le0$, $\lambda_i\ge0$, and $\lambda_ig_i=0$. For convex problems they are also sufficient.
Polyak–Łojasiewicz inequality @16: $\frac12\|\nabla f(w)\|^2\ge\mu(f(w)-f^*)$. It gives gradient descent a linear rate without convexity.
Soft thresholding @16: $S_\lambda(z)=\operatorname{sgn}(z)\max(|z|-\lambda,0)$, the minimizer of $\frac12(w-z)^2+\lambda|w|$. It sets small values to exactly zero.
Efficient frontier @16: The portfolios with the least variance for each expected return. With cash at rate $r_f$, the best risky portfolio is proportional to $\Sigma^{-1}(\mu-r_f\mathbf 1)$.
Kelly criterion @16: Bet the fraction that maximizes $\mathbb E[\ln(\text{wealth})]$. At odds $b:1$ and win probability $p$ that is $f^*=p-\frac{1-p}b$.

## Machine learning
Attention @19: $\operatorname{softmax}\bigl(QK^\top/\sqrt{d_k}\bigr)V$, a weighted average of the rows of $V$. The factor $\sqrt{d_k}$ keeps the scores from growing with the dimension.
Softmax Jacobian @19: $\operatorname{diag}(p)-pp^\top$. It is positive semidefinite, and its null space is spanned by $\mathbf 1$, because adding a constant to every logit changes nothing.
RMSNorm @19: Division of a vector by its root mean square $\sqrt{\frac1d\sum x_i^2+\varepsilon}$. Applied before each residual block, it leaves the identity path $x_{l+1}=x_l+F_l(\cdot)$ untouched.
FlashAttention @19: Attention computed block by block with a running maximum and normalizer, so the $N\times N$ score matrix never has to be stored.
Backpropagation @12: The chain rule applied from the output backward. It gives the gradient of a scalar for a small constant multiple of the cost of computing the scalar.

## Stochastic calculus and finance
Brownian motion @17: A continuous process $W_t$ with $W_0=0$ and independent increments $W_t-W_s\sim\mathcal N(0,t-s)$. Its quadratic variation is $(dW_t)^2=dt$.
Itô’s lemma @17: The chain rule for stochastic processes. It has an extra term $\frac12\sigma^2f_{xx}\,dt$, because $(dW_t)^2=dt$ is not negligible.
Geometric Brownian motion @17: $dS_t=\mu S_t\,dt+\sigma S_t\,dW_t$, with solution $S_t=S_0\exp\bigl((\mu-\frac12\sigma^2)t+\sigma W_t\bigr)$.
Black–Scholes equation @17: The equation for the price of an option that can be hedged continuously with the stock. The drift $\mu$ does not appear in it.
Girsanov’s theorem @17: Reweighting probabilities by $Z_t=\exp(-\theta W_t-\frac12\theta^2t)$ makes $W_t+\theta t$ a Brownian motion. This is how a real drift is traded for the risk-free rate.
Jump diffusion @21: Brownian motion plus jumps at random times. Merton’s model uses it to explain the steep volatility skew of options close to expiry.
Heston model @21: A stock whose variance is itself random: $dv_t=\kappa(\theta-v_t)\,dt+\xi\sqrt{v_t}\,dW_t^v$. If $2\kappa\theta\ge\xi^2$ (Feller’s condition), $v_t$ never reaches zero.
Local volatility @21: Dupire’s $\sigma_{\mathrm{loc}}(K,T)$, the one function of price and time that reproduces every quoted option price.
Affine short-rate model @21: A model, such as Vasicek or CIR, whose bond prices are $P(t,T)=\exp\bigl(A(\tau)-B(\tau)r_t\bigr)$ with $\tau=T-t$.

## Numerical methods and control
Crank–Nicolson method @18: The average of the explicit and the implicit step. It is stable for every step size and second-order accurate in space and time.
Milstein scheme @18: Euler–Maruyama plus the term $\frac12\sigma\sigma'\bigl((\Delta W)^2-\Delta t\bigr)$. The strong order rises from $\frac12$ to $1$.
Control variate @18: Subtracting $\beta(C-\mathbb E[C])$ from an estimator, for some $C$ with known mean. With the best $\beta$ the variance falls by the factor $1-\rho^2$.
Bellman operator @20: $(\mathcal TV)(s)=\max_a\bigl[R(s,a)+\gamma\sum_{s'}P(s'\mid s,a)V(s')\bigr]$. It shrinks distances by the factor $\gamma$, so value iteration converges to the only fixed point $V^*$.
Policy gradient @20: The gradient of expected reward, $\mathbb E[\nabla_\theta\ln\pi_\theta(a\mid s)(Q-b(s))]$. A baseline $b(s)$ reduces the variance and adds no bias.
Proximal policy optimization @20: Policy gradient steps with the probability ratio clipped to $[1-\varepsilon,1+\varepsilon]$, which removes the reward for moving too far at once.
Almgren–Chriss schedule @20: The way to sell a block of shares that best balances price risk against market impact: $x(t)=X_0\frac{\sinh\kappa(T-t)}{\sinh\kappa T}$ with $\kappa=\sqrt{\lambda\sigma^2/\eta}$.

## Number theory and abstract algebra
Bézout’s identity @23: $\gcd(a,b)=ax+by$ for some integers $x,y$, found by the Euclidean algorithm. So $a$ has an inverse modulo $n$ exactly when $\gcd(a,n)=1$.
Euler’s totient @23: $\varphi(n)=n\prod_{p\mid n}(1-\frac1p)$, the count of residues coprime to $n$. If $\gcd(a,n)=1$ then $a^{\varphi(n)}\equiv1\pmod n$. RSA rests on this.
Chinese remainder theorem @23: If the moduli are pairwise coprime, any set of remainders is met by exactly one number modulo their product.
Elliptic curve group @23: The points of $y^2=x^3+ax+b$ over $\mathbb F_p$, with one point at infinity, form an abelian group under the chord-and-tangent rule.
Group @24: A set with an associative operation, an identity, and an inverse for every element.
Lagrange’s theorem @24: The order of a subgroup divides the order of a finite group: $|G|=[G:H]\,|H|$.
Normal subgroup @24: A subgroup with $gNg^{-1}=N$ for all $g$. These are the subgroups by which one can form a quotient $G/N$, and they are exactly the kernels of homomorphisms.
Ideal @24: A subset $I$ of a ring, closed under addition and under multiplication by any ring element. $R/I$ is a field when $R$ is commutative and $I$ is maximal.
Finite field @24: There is one field with $p^n$ elements for each prime power, up to isomorphism: $\mathbb F_p[x]$ modulo an irreducible polynomial of degree $n$.
Galois group @24: The automorphisms of a field $L$ that fix a subfield $K$. The general quintic has group $S_5$, which is not solvable, so it has no formula in radicals.

## Graphs
Euler’s formula @25: A connected planar graph satisfies $V-E+F=2$. A simple one with $V\ge3$ therefore has at most $3V-6$ edges.
Graph Laplacian @25: $L=D-A$, with $x^\top Lx=\sum_{\{i,j\}\in E}(x_i-x_j)^2\ge0$. The graph is connected exactly when the second eigenvalue $\lambda_2$ is positive.
Max-flow min-cut theorem @25: The largest flow from $s$ to $t$ equals the smallest total capacity of a set of edges whose removal separates them.
Ramsey number @25: $R(s,t)$, the smallest $n$ for which every red–blue coloring of the edges of $K_n$ has a red $K_s$ or a blue $K_t$. $R(3,3)=6$.

## Analysis
Complete metric space @26: One in which every Cauchy sequence converges to a point of the space.
Banach fixed-point theorem @26: On a complete space, a map with $d(Tx,Ty)\le\gamma\,d(x,y)$ and $\gamma<1$ has exactly one fixed point, and iteration from anywhere leads to it.
Dominated convergence @26: If $f_n\to f$ almost everywhere and $|f_n|\le g$ with $g$ integrable, then $\int f_n\to\int f$.
Hilbert space @26: A complete space with an inner product. By Riesz’s theorem every bounded linear functional on it is $\ell(x)=\langle x,y\rangle$ for one $y$.
Holomorphic function @27: A function with a complex derivative on an open set. With $f=u+iv$ that means $u_x=v_y$ and $u_y=-v_x$ (Cauchy–Riemann). It then has derivatives of every order.
Residue theorem @27: $\oint_\gamma f\,dz=2\pi i$ times the sum of the residues of $f$ at the singularities inside $\gamma$.

## Topology and geometry
Topological space @28: A set with a chosen family of open sets, closed under unions and finite intersections. That is enough to define continuity.
Fundamental group @28: $\pi_1(X)$, the loops at a point, counted as equal if one can be deformed into the other. For the circle it is $\mathbb Z$.
Stokes’ theorem @28: $\int_Md\omega=\int_{\partial M}\omega$. The theorems of Green, Gauss and classical Stokes are special cases.
Gauss–Bonnet theorem @28: On a closed surface $\iint K\,dA=2\pi\chi$. The total curvature depends only on the number of holes.
Geodesic @28: A curve that goes as straight as the space allows: $\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0$.
Lie group @28: A group that is also a smooth manifold, like the rotations $SO(3)$. Its tangent space at the identity is its Lie algebra, and $\exp$ maps the algebra into the group.

## Differential equations and games
Laplace, heat and wave equations @29: $\Delta u=0$ (equilibrium), $u_t=\alpha\Delta u$ (diffusion) and $u_{tt}=c^2\Delta u$ (waves with finite speed), the models of elliptic, parabolic and hyperbolic equations.
Nash equilibrium @29: A choice of strategies from which no player gains by changing alone.
Minimax theorem @29: In a finite two-player zero-sum game with mixed strategies, $\max_x\min_yx^\top Ay=\min_y\max_xx^\top Ay$.

## Time series
ARMA model @30: $\phi(B)X_t=\theta(B)\varepsilon_t$, with $B$ the backshift operator. The causal model is stationary when all roots of $\phi$ lie outside the unit circle.
Cointegration @30: Two series that wander like random walks although some combination $Y_t-\beta X_t$ is stationary.
GARCH(1,1) @30: Volatility that remembers: $\sigma_t^2=\omega+\alpha r_{t-1}^2+\beta\sigma_{t-1}^2$. The long-run variance is finite when $\alpha+\beta<1$.
Kalman filter @30: The best running estimate of a hidden state in a linear system with Gaussian noise. The gain decides how much each new measurement counts.

## Logic
Contrapositive @31: “If not $Q$ then not $P$”. It is equivalent to “if $P$ then $Q$”, and both to $\neg P\lor Q$.
Negating quantifiers @31: “Not for all” means “for some, not”: $\neg\forall x\,P(x)\iff\exists x\,\neg P(x)$.
Cantor’s theorem @31: No function from $A$ to $\mathcal P(A)$ is surjective, so $|A|<|\mathcal P(A)|$. There is no largest set.
Cantor–Schröder–Bernstein theorem @31: If each of two sets can be mapped injectively into the other, there is a bijection between them.

## Variations and dynamics
Euler–Lagrange equation @32: $\frac{\partial L}{\partial y}-\frac{d}{dx}\frac{\partial L}{\partial y'}=0$, which a function must satisfy to make $\int L(x,y,y')\,dx$ stationary.
Noether’s theorem @32: Every continuous symmetry of the action gives a conserved quantity: time gives energy, position momentum, rotation angular momentum.
Laplace transform @32: $\mathcal L\{f\}(s)=\int_0^\infty e^{-st}f(t)\,dt$. It turns derivatives into multiplication by $s$ and convolutions into products.
Lyapunov function @32: A function with a strict minimum at an equilibrium that never increases along solutions. If one exists, the equilibrium is stable.

## Measure, statistics and causality
Lebesgue integral @33: The integral built by slicing the range of a function instead of its domain. Countable sets such as $\mathbb Q$ have measure zero and do not affect it.
Neyman–Pearson lemma @33: Among tests of one simple hypothesis against another at a given level, rejecting when $p_1(x)/p_0(x)$ is large has the greatest power.
Martingale @33: A process whose expected next value is its present value: $\mathbb E[M_t\mid\mathcal F_s]=M_s$. Under mild conditions, stopping it early does not change its mean.
Vickrey auction @33: The highest sealed bid wins but pays the second-highest. Bidding your true value is then a dominant strategy.
Backdoor criterion @33: When a set $Z$ may be adjusted for. If it blocks every backdoor path from $X$ to $Y$ and contains no effect of $X$, then $P(Y\mid\operatorname{do}(x))=\sum_zP(Y\mid x,z)P(z)$.

## Algebraic topology and categories
Homology @34: $H_k=\ker\partial_k/\operatorname{im}\partial_{k+1}$, the $k$-dimensional cycles that are not boundaries. Its rank, the Betti number $\beta_k$, counts the holes.
Brouwer’s fixed-point theorem @34: Every continuous map from a closed ball to itself leaves some point where it is.
Nullstellensatz @34: Over $\mathbb C$, the polynomials that vanish wherever all of $J$ does are those with some power in $J$: $I(V(J))=\sqrt J$.
Bézout’s theorem @34: Two projective plane curves over $\mathbb C$ of degrees $m$ and $n$ with no common component meet in exactly $mn$ points, counted with multiplicity.
Yoneda lemma @34: $\operatorname{Nat}(\operatorname{Hom}(A,-),F)\cong F(A)$. An object is determined, up to isomorphism, by the maps out of it.

## Computability and chaos
Halting problem @35: Deciding whether a given program stops on a given input. No program can do this for all cases.
Rice’s theorem @35: Every property of what a program computes, unless it holds for all programs or for none, is undecidable.
Gödel’s incompleteness theorems @35: A consistent theory with computable axioms and enough arithmetic leaves some statement neither provable nor refutable, and cannot prove its own consistency.
NP-completeness @35: A problem in $\mathsf{NP}$ to which every other one reduces in polynomial time. SAT was the first (Cook–Levin). A fast algorithm for one gives $\mathsf P=\mathsf{NP}$.
Lyapunov exponent @35: The average exponential rate at which nearby orbits separate. For the logistic map with $r=4$ it is $\ln2$.
Box-counting dimension @35: $\lim_{\varepsilon\to0}\frac{\ln N(\varepsilon)}{\ln(1/\varepsilon)}$, where $N(\varepsilon)$ boxes of side $\varepsilon$ cover the set. For the Cantor set it is $\frac{\ln2}{\ln3}\approx0.631$, equal to the Hausdorff dimension.

# Formulas

## Algebra and counting
De Morgan’s laws @1: (A\cup B)^c=A^c\cap B^c,\qquad(A\cap B)^c=A^c\cup B^c
Bell numbers @1: B_{n+1}=\sum_{k=0}^n\binom nkB_k
Quadratic formula @2: x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}
Euler’s formula @2: e^{i\theta}=\cos\theta+i\sin\theta,\qquad e^{i\pi}+1=0
Binomial theorem @3: (x+y)^n=\sum_{k=0}^n\binom nkx^{n-k}y^k
Derangements @3: D_n=n!\sum_{k=0}^n\frac{(-1)^k}{k!}\approx\frac{n!}e
Harmonic, geometric and arithmetic mean @3: \frac n{\sum_{i=1}^n1/x_i}\le\Bigl(\prod_{i=1}^nx_i\Bigr)^{1/n}\le\frac1n\sum_{i=1}^nx_i
Cauchy–Schwarz inequality @11: \Bigl(\sum_{i=1}^na_ib_i\Bigr)^2\le\Bigl(\sum_{i=1}^na_i^2\Bigr)\Bigl(\sum_{i=1}^nb_i^2\Bigr)
Jensen’s inequality @11: f(\mathbb E[X])\le\mathbb E[f(X)]\qquad(f\text{ convex})

## Linear algebra and geometry
Determinant of a block matrix @4: \det\begin{pmatrix}A&B\\C&D\end{pmatrix}=\det(A)\det(D-CA^{-1}B)\qquad(A\text{ invertible})
Cayley–Hamilton theorem @4: p(\lambda)=\det(\lambda I-A)\implies p(A)=0
Vector triple product @9: \mathbf a\times(\mathbf b\times\mathbf c)=\mathbf b(\mathbf a\cdot\mathbf c)-\mathbf c(\mathbf a\cdot\mathbf b)
Distance between skew lines @9: d=\frac{|(\mathbf a_2-\mathbf a_1)\cdot(\mathbf b_1\times\mathbf b_2)|}{\|\mathbf b_1\times\mathbf b_2\|}
Spectral theorem @14: A=A^\top\implies A=Q\Lambda Q^\top,\quad Q^\top Q=I
Singular value decomposition @14: A=U\Sigma V^\top=\sum_{i=1}^r\sigma_i\mathbf u_i\mathbf v_i^\top
Best rank-k approximation @14: \min_{\operatorname{rank}B\le k}\|A-B\|_2=\|A-A_k\|_2=\sigma_{k+1}
Least squares @14: \hat{\mathbf w}=(X^\top X)^{-1}X^\top\mathbf y

## Calculus and Fourier analysis
Integration by parts @7: \int u\,dv=uv-\int v\,du
King’s property @7: \int_a^bf(x)\,dx=\int_a^bf(a+b-x)\,dx
Leibniz integral rule @7: \frac{d}{dx}\int_{\alpha(x)}^{\beta(x)}g(t)\,dt=g(\beta(x))\,\beta'(x)-g(\alpha(x))\,\alpha'(x)
Rotation matrix @8: R(\theta)=\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix}
Taylor’s theorem @12: f(x)=\sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x-a)^k+\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}
Gaussian integral @12: \int_{-\infty}^\infty e^{-x^2}\,dx=\sqrt\pi
Hessian–vector product @12: \nabla^2f(\mathbf w)\,\mathbf v=\nabla_{\mathbf w}\bigl(\nabla f(\mathbf w)^\top\mathbf v\bigr)
Bochner’s theorem @13: k(\mathbf x-\mathbf y)=\int_{\mathbb R^d}e^{i\boldsymbol\omega^\top(\mathbf x-\mathbf y)}\,p(\boldsymbol\omega)\,d\boldsymbol\omega

## Probability and information
Bayes’ theorem @10: P(H\mid E)=\frac{P(E\mid H)\,P(H)}{P(E)}
Law of total variance @10: \operatorname{Var}(X)=\mathbb E[\operatorname{Var}(X\mid Y)]+\operatorname{Var}(\mathbb E[X\mid Y])
Hoeffding’s inequality @15: P\bigl(|\bar X-\mathbb E[\bar X]|\ge t\bigr)\le2\exp\Bigl(-\frac{2n^2t^2}{\sum_{i=1}^n(b_i-a_i)^2}\Bigr)
Cramér–Rao bound @15: \operatorname{Var}(\hat\theta)\ge\frac1{I(\theta)},\qquad I(\theta)=-\mathbb E\Bigl[\frac{\partial^2}{\partial\theta^2}\ln p_\theta(X)\Bigr]
Cross-entropy @15: H(P,Q)=H(P)+D_{\mathrm{KL}}(P\|Q)

## Optimization and machine learning
Fenchel–Young inequality @11: f(\mathbf x)+f^*(\mathbf y)\ge\mathbf x^\top\mathbf y
Log-sum-exp @11: \ln\sum_ie^{z_i}=M+\ln\sum_ie^{z_i-M},\qquad M=\max_iz_i
KKT conditions @16: \nabla f(x^*)+\sum_i\lambda_i\nabla g_i(x^*)=0,\qquad g_i(x^*)\le0,\quad\lambda_i\ge0,\quad\lambda_ig_i(x^*)=0
Black–Litterman posterior @16: \boldsymbol\mu_{\mathrm{BL}}=\bigl[(\tau\Sigma)^{-1}+P^\top\Omega^{-1}P\bigr]^{-1}\bigl[(\tau\Sigma)^{-1}\boldsymbol\Pi+P^\top\Omega^{-1}\mathbf Q\bigr]
Kelly fraction @16: f^*=p-\frac{1-p}b,\qquad f^*=\frac{\mu-r_f}{\sigma^2}
Attention @19: \operatorname{Attention}(Q,K,V)=\operatorname{softmax}\Bigl(\frac{QK^\top}{\sqrt{d_k}}\Bigr)V
Softmax Jacobian @19: \frac{\partial p_i}{\partial z_j}=p_i(\delta_{ij}-p_j)
Merging blocks in FlashAttention @19: m=\max(m_1,m_2),\qquad\ell=e^{m_1-m}\ell_1+e^{m_2-m}\ell_2

## Stochastic calculus, finance and control
Itô’s lemma @17: df=\Bigl(\frac{\partial f}{\partial t}+\mu\frac{\partial f}{\partial x}+\frac12\sigma^2\frac{\partial^2f}{\partial x^2}\Bigr)dt+\sigma\frac{\partial f}{\partial x}\,dW_t
Black–Scholes equation @17: \frac{\partial V}{\partial t}+\frac12\sigma^2S^2\frac{\partial^2V}{\partial S^2}+rS\frac{\partial V}{\partial S}-rV=0
Black–Scholes call price @17: C=S\Phi(d_1)-Ke^{-rT}\Phi(d_2),\qquad d_{1,2}=\frac{\ln(S/K)+(r\pm\frac12\sigma^2)T}{\sigma\sqrt T}
Milstein scheme @18: X_{n+1}=X_n+\mu\,\Delta t+\sigma\,\Delta W_n+\frac12\sigma\sigma'\bigl((\Delta W_n)^2-\Delta t\bigr)
Policy gradient theorem @20: \nabla_\theta J=\mathbb E\Bigl[\sum_t\gamma^t\,\nabla_\theta\ln\pi_\theta(a_t\mid s_t)\bigl(Q^\pi(s_t,a_t)-b(s_t)\bigr)\Bigr]
Dupire’s formula (no dividends) @21: \sigma_{\mathrm{loc}}^2(K,T)=\frac{\partial_TC+rK\,\partial_KC}{\frac12K^2\,\partial_{KK}C}
Heston variance @21: dv_t=\kappa(\theta-v_t)\,dt+\xi\sqrt{v_t}\,dW_t^v

## Number theory, groups and graphs
Bézout’s identity @23: ax+by=\gcd(a,b)
Euler’s theorem @23: \gcd(a,n)=1\implies a^{\varphi(n)}\equiv1\pmod n
Chinese remainder theorem @23: \mathbb Z/(n_1\cdots n_k)\mathbb Z\cong\mathbb Z/n_1\mathbb Z\times\cdots\times\mathbb Z/n_k\mathbb Z\qquad(n_i\text{ pairwise coprime})
Lagrange’s theorem @24: |G|=[G:H]\,|H|
First isomorphism theorem @24: G/\ker\phi\cong\operatorname{im}\phi
Euler’s formula for planar graphs @25: V-E+F=2
Laplacian quadratic form @25: \mathbf x^\top L\mathbf x=\sum_{\{i,j\}\in E}(x_i-x_j)^2
Max-flow min-cut theorem @25: \max_f|f|=\min_{(S,T)}c(S,T)

## Analysis and geometry
Banach iteration @26: d(x_k,x^*)\le\frac{\gamma^k}{1-\gamma}\,d(x_1,x_0)
Cauchy’s integral formula @27: f^{(n)}(z_0)=\frac{n!}{2\pi i}\oint_\gamma\frac{f(z)}{(z-z_0)^{n+1}}\,dz
Residue theorem @27: \oint_\gamma f(z)\,dz=2\pi i\sum_k\operatorname{Res}(f,z_k)
Stokes’ theorem @28: \int_Md\omega=\int_{\partial M}\omega
Gauss–Bonnet theorem @28: \iint_MK\,dA=2\pi\chi(M)=2\pi(2-2g)
Rodrigues’ rotation formula @28: \exp(\theta K)=I+\sin\theta\,K+(1-\cos\theta)K^2,\qquad K=[\hat{\mathbf u}]_\times

## Differential equations, games and time series
Solution of the heat equation @29: u(x,t)=\frac1{\sqrt{4\pi\alpha t}}\int_{-\infty}^\infty e^{-(x-y)^2/(4\alpha t)}\,u_0(y)\,dy
Minimax theorem @29: \max_{\mathbf x}\min_{\mathbf y}\mathbf x^\top A\mathbf y=\min_{\mathbf y}\max_{\mathbf x}\mathbf x^\top A\mathbf y
GARCH(1,1) @30: \sigma_t^2=\omega+\alpha r_{t-1}^2+\beta\sigma_{t-1}^2,\qquad\bar\sigma^2=\frac\omega{1-\alpha-\beta}
Kalman gain @30: K_t=P_{t|t-1}H^\top\bigl(HP_{t|t-1}H^\top+R\bigr)^{-1},\qquad P_{t|t}=(I-K_tH)P_{t|t-1}

## Logic, variations and causality
Cantor’s theorem @31: |A|<|\mathcal P(A)|,\qquad|\mathbb N|=\aleph_0<2^{\aleph_0}=|\mathbb R|
Euler–Lagrange equation @32: \frac{\partial L}{\partial y}-\frac{d}{dx}\frac{\partial L}{\partial y'}=0
Beltrami identity @32: L-y'\frac{\partial L}{\partial y'}=C\qquad\Bigl(\frac{\partial L}{\partial x}=0\Bigr)
Laplace transform of a derivative @32: \mathcal L\{f'\}(s)=sF(s)-f(0)
Matrix exponential @32: \dot{\mathbf x}=A\mathbf x\implies\mathbf x(t)=e^{At}\mathbf x_0,\qquad\mathcal L\{e^{At}\}=(sI-A)^{-1}
Frenet–Serret equations @32: T'=\kappa N,\qquad N'=-\kappa T+\tau B,\qquad B'=-\tau N
Azuma–Hoeffding inequality @33: P(|M_n-M_0|\ge t)\le2\exp\Bigl(-\frac{t^2}{2\sum_kc_k^2}\Bigr),\qquad|M_k-M_{k-1}|\le c_k
Backdoor adjustment @33: P(Y\mid\operatorname{do}(X=x))=\sum_zP(Y\mid X=x,Z=z)\,P(Z=z)

## Topology, computability and chaos
Homology and Euler characteristic @34: H_k=\frac{\ker\partial_k}{\operatorname{im}\partial_{k+1}},\qquad\chi=\sum_{k\ge0}(-1)^k\beta_k
Nullstellensatz @34: I(V(J))=\sqrt J=\{f : f^m\in J\text{ for some }m\ge1\}
Yoneda lemma @34: \operatorname{Nat}\bigl(\operatorname{Hom}(A,-),F\bigr)\cong F(A)
Lyapunov exponent @35: \lambda(x_0)=\lim_{N\to\infty}\frac1N\sum_{n=0}^{N-1}\ln|f'(x_n)|
Lorenz system @35: \dot x=\sigma(y-x),\qquad\dot y=x(\rho-z)-y,\qquad\dot z=xy-\beta z
Box-counting dimension @35: \dim_{\mathrm B}F=\lim_{\varepsilon\to0}\frac{\ln N(\varepsilon)}{\ln(1/\varepsilon)}
