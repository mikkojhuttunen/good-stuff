// physics/rolling: a can that rolls without slipping down an incline and holds a liquid, in a reduced model.
// Shell: ring of radius R, mass M, moment of inertia I (a thin shell: M R^2). Liquid: one lump of mass m (the pool) at distance rho from
// the axis (for a half-full can the pool's centre of mass sits at 4 R / (3 pi) = 0.424 R), free to swing round the axis at angle psi.
// The liquid drags on the wall with a torque c (psi' - phi'): c = 0 is an ideal thin liquid that slides freely, large c is a thick liquid
// that is dragged round with the shell (c -> infinity: frozen, an off-centre weight). The lump is a model of the pool's centre of mass,
// not a fluid simulation: it has no free surface, waves or spreading. Heat is the energy lost in the drag.
// Angles run clockwise from the upward normal of the incline; the can rolls towards +x, down the slope. phi is the shell's turning angle.
// State [phi, psi, dphi, dpsi, heat]. Lagrange equations, with a = (M + m) R^2 + I, b = m R rho, d = m rho^2:
//   a phi'' + b cos(psi) psi'' = b sin(psi) psi'^2 + (M + m) g R sin(theta) + c (psi' - phi')
//   b cos(psi) phi'' + d psi'' = m g rho sin(psi + theta) - c (psi' - phi')
import { integrate, at } from './ode.mjs';

export function rollingCan({ theta = 0.35, g = 9.81, R = 0.12, M = 0.5, m = 1.5, I = M * R * R, rho = (4 * R) / (3 * Math.PI), c = 0, psi0 = Math.PI - theta, tEnd = 4, dt = 0.0005 } = {}) {
  const a = (M + m) * R * R + I, b = m * R * rho, d = m * rho * rho;
  const h = c > 0 ? Math.min(dt, (0.25 * d) / c) : dt;   // the drag term is stiff for a thick liquid: keep the step well inside its time scale
  const f = (t, [phi, psi, w, u]) => {
    const drag = c * (u - w), r1 = b * Math.sin(psi) * u * u + (M + m) * g * R * Math.sin(theta) + drag, r2 = m * g * rho * Math.sin(psi + theta) - drag;
    const k = b * Math.cos(psi), det = a * d - k * k;
    return [w, u, (r1 * d - k * r2) / det, (a * r2 - k * r1) / det, c * (u - w) * (u - w)];
  };
  const sol = integrate(f, [0, psi0, 0, 0, 0], { tEnd, dt: h });
  const potential = (x, psi) => -(M + m) * g * Math.sin(theta) * x - m * g * rho * Math.sin(theta) * Math.sin(psi) + m * g * rho * Math.cos(theta) * Math.cos(psi);
  const U0 = potential(0, psi0);
  return {
    R, theta, g, M, m, I, rho,
    // phi, psi, angular speeds w (shell) and u (pool), heat, distance x and speed v of the axis along the incline
    state(t) { const [phi, psi, w, u, heat] = at(sol, t); return { phi, psi, w, u, heat, x: R * phi, v: R * w }; },
    // Energies in joules since release: drop = potential energy given up, shell and liquid kinetic energy, heat from the drag.
    // drop = shell + liquid + heat at every time.
    energies(t) {
      const { psi, w, u, heat, x, v } = this.state(t);
      const vx = v + rho * Math.cos(psi) * u, vy = -rho * Math.sin(psi) * u;
      const shell = 0.5 * M * v * v + 0.5 * I * w * w, liquid = 0.5 * m * (vx * vx + vy * vy);
      return { drop: U0 - potential(x, psi), shell, liquid, kinetic: shell + liquid, heat };
    },
  };
}
