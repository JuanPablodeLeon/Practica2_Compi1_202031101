class Gramatica {
    constructor(datos) {
        this.terminales = [...datos.terminales];
        this.noTerminales = [...datos.noTerminales];
        this.producciones = {};
        this.nTInicial = datos.inicial;

        for (const [nt, alternativas] of Object.entries(datos.producciones)) {
            this.producciones[nt] = alternativas.map(alt =>
                alt.length === 0 ? '&' : alt.join(' ')
            );
        }
    }

    getTerminales() {
        return this.terminales;
    }

    getNoTerminales() {
        return this.noTerminales;
    }

    getNTInicial() {
        return this.nTInicial;
    }

    getProducciones() {
        return this.producciones;
    }
}

function primerSimbolo(produccion) {
    return produccion.trim().split(/\s+/)[0];
}

function simbolos(produccion) {
    if (produccion.trim() === '&') return ['&'];
    return produccion.trim().split(/\s+/);
}

function esTerminal(sim) {
    return !sim.startsWith('%');
}

class GSVicio {
    constructor(gramatica) {
        this.terminales = [...gramatica.getTerminales()];
        this.noTerminales = [...gramatica.getNoTerminales()];
        this.nTInicial = gramatica.getNTInicial();
        this.producciones = {};

        for (const [nt, prods] of Object.entries(gramatica.getProducciones())) {
            this.producciones[nt] = [...prods];
        }
        for (const [nt, prods] of Object.entries({ ...this.producciones })) {
            if (this._esRecursivo(nt, prods)) {
                this._quitarRecursividad(nt, prods);
            }
        }
        this._llamadaFactorizacion();
        this._construirTerminales();
    }

    _asignarNuevoNTerminal(base) {
        let candidate = base + "'";
        while (this.noTerminales.includes(candidate)) candidate += "'";
        return candidate;
    }

    _esRecursivo(nt, prods) {
        return prods.some(p => primerSimbolo(p) === nt);
    }

    _quitarRecursividad(A, prods) {
        const alfa = [];
        const beta = [];

        for (const p of prods) {
            const syms = simbolos(p);
            if (syms[0] === A) {
                alfa.push(syms.slice(1).join(' ') || '&');
            } else {
                beta.push(p);
            }
        }

        const AP = this._asignarNuevoNTerminal(A);

        const nuevasA = beta.length > 0 ? beta.map(b => b === '&' ? AP : b + ' ' + AP) : [AP];

        const nuevasAP = alfa.map(a => a === '&' ? AP : a + ' ' + AP);
        nuevasAP.push('&');

        this.producciones[A] = nuevasA;
        this.producciones[AP] = nuevasAP;

        const idx = this.noTerminales.indexOf(A);
        this.noTerminales.splice(idx + 1, 0, AP);
    }

    _llamadaFactorizacion() {
        let factorizacion = true;
        while (factorizacion) {
            factorizacion = false;
            for (const nt of [...this.noTerminales]) {
                const prods = this.producciones[nt];
                const indices = this._esFactorizable(prods);
                if (indices.size > 0) {
                    this._factorizar(nt, prods, indices);
                    factorizacion = true;
                    break;
                }

            }
        }
    }

    _esFactorizable(prods) {
        for (let i = 0; i < prods.length; i++) {
            const grupo = new Set([i]);
            const pi = primerSimbolo(prods[i]);
            for (let j = 0; j < prods.length; j++) {
                if (i !== j && primerSimbolo(prods[j]) === pi) grupo.add(j);
            }
            if (grupo.size > 1) return grupo;
        }
        return new Set();
    }

    _factorizar(A, prods, indices) {
        const grupo = [...indices].map(i => simbolos(prods[i]));
        let prefixLen = 0;
        outer: while (true) {
            const ref = grupo[0][prefixLen];
            if (!ref) break;
            for (const g of grupo) {
                if (g[prefixLen] !== ref) break outer;
            }
            prefixLen++;
        }

        const prefijo = grupo[0].slice(0, prefixLen).join(' ');
        const AP = this._asignarNuevoNTerminal(A);

        const nuevasA = [];
        const nuevasAP = [];

        for (let j = 0; j < prods.length; j++) {
            if (!indices.has(j)) {
                nuevasA.push(prods[j]);
            }
        }
        nuevasA.push(prefijo + ' ' + AP);

        for (const idx of indices) {
            const resto = simbolos(prods[idx]).slice(prefixLen).join(' ');
            nuevasAP.push(resto || '&');
        }

        this.producciones[A] = nuevasA;
        this.producciones[AP] = nuevasAP;

        const idxA = this.noTerminales.indexOf(A);
        this.noTerminales.splice(idxA + 1, 0, AP);
    }

    _construirTerminales() {
        const set = new Set();
        for (const prods of Object.values(this.producciones)) {
            for (const p of prods) {
                for (const s of simbolos(p)) {
                    if (s !== '&' && esTerminal(s)) set.add(s);
                }
            }
        }
        this.terminales = [...set];
    }

    getTerminales() { return this.terminales; }
    getNoTerminales() { return this.noTerminales; }
    getNTInicial() { return this.nTInicial; }
    getProducciones() { return this.producciones; }
}

class Primero {
    constructor(gSVicio) {
        this.primeros = {};
        this.valoresM = {};
        this.gSVicio = gSVicio;

        for (const nt of gSVicio.getNoTerminales()) {
            this.primeros[nt] = new Set();
            this.valoresM[nt] = new Map();
            for (const p of gSVicio.getProducciones()[nt]) {
                this.valoresM[nt].set(p, new Set());
            }
        }

        this._calcular();
    }

    _calcular() {
        for (let iter = 0; iter < 10; iter++) {
            for (const A of this.gSVicio.getNoTerminales()) {
                for (const prod of this.gSVicio.getProducciones()[A]) {
                    this._primeroDeProduccion(A, prod);
                }
            }
        }
    }

    _primeroDeProduccion(A, prod) {
        const syms = simbolos(prod);
        for (const s of syms) {
            if (s === '&') {
                this.primeros[A].add('&');
                this.valoresM[A].get(prod).add('&');
                break;
            } else if (esTerminal(s)) {
                this.primeros[A].add(s);
                this.valoresM[A].get(prod).add(s);
                break;
            } else {
                const pS = this.primeros[s] || new Set();
                for (const t of pS) {
                    if (t !== '&') {
                        this.primeros[A].add(t);
                        this.valoresM[A].get(prod).add(t);
                    }
                }
                if (!pS.has('&')) break;
            }
        }

        const allDerEpsilon = syms.every(s => {
            if (s === '&') return true;
            if (esTerminal(s)) return false;
            return (this.primeros[s] || new Set()).has('&');
        });
        if (allDerEpsilon) {
            this.primeros[A].add('&');
            this.valoresM[A].get(prod).add('&');
        }
    }

    getPrimeros() { return this.primeros; }
    getValoresM() { return this.valoresM; }
}

class Siguiente {
    constructor(gSVicio, primero) {
        this.siguientes = {};
        this.gSVicio = gSVicio;
        this.primero = primero;

        for (const nt of gSVicio.getNoTerminales()) {
            this.siguientes[nt] = new Set();
        }
        this.siguientes[gSVicio.getNTInicial()].add('$');

        for (let iter = 0; iter < 10; iter++) {
            this._calcular();
        }
    }

    _calcular() {
        const prods = this.gSVicio.getProducciones();
        const prim = this.primero.getPrimeros();

        for (const A of this.gSVicio.getNoTerminales()) {
            for (const prod of prods[A]) {
                const syms = simbolos(prod);
                for (let i = 0; i < syms.length; i++) {
                    const B = syms[i];
                    if (esTerminal(B) || B === '&') continue;

                    const beta = syms.slice(i + 1);
                    const primBeta = this._primeroSecuencia(beta, prim);

                    for (const t of primBeta) {
                        if (t !== '&') this.siguientes[B].add(t);
                    }

                    if (primBeta.has('&') || beta.length === 0) {
                        for (const t of this.siguientes[A]) {
                            this.siguientes[B].add(t);
                        }
                    }
                }
            }
        }
    }

    _primeroSecuencia(syms, prim) {
        const result = new Set();
        for (const s of syms) {
            if (s === '&') {
                result.add('&');
                break;
            } else if (esTerminal(s)) {
                result.add(s);
                break;
            } else {
                const pS = prim[s] || new Set();
                for (const t of pS) {
                    if (t !== '&') result.add(t);
                }
                if (!pS.has('&')) break;
            }
        }
        if (syms.length === 0) result.add('&');
        return result;
    }

    getSiguientes() { return this.siguientes; }
}

class TablaM {
    constructor(gSVicio, primero, siguiente) {
        this.tablaM = {};
        this.colisiones = [];

        const terminales = [...gSVicio.getTerminales(), '$'];
        for (const nt of gSVicio.getNoTerminales()) {
            this.tablaM[nt] = {};
            for (const t of terminales) {
                this.tablaM[nt][t] = null;
            }
        }

        const prim = primero.getPrimeros();
        const valM = primero.getValoresM();
        const sig = siguiente.getSiguientes();
        const prods = gSVicio.getProducciones();

        for (const A of gSVicio.getNoTerminales()) {
            for (const prod of prods[A]) {
                const primProd = valM[A].get(prod);

                for (const t of primProd) {
                    if (t !== '&') {
                        const entrada = `${A} -> ${prod}`;
                        if (this.tablaM[A][t] && this.tablaM[A][t] !== entrada) {
                            this.colisiones.push({ nt: A, terminal: t, conflicto: [this.tablaM[A][t], entrada] });
                        }
                        this.tablaM[A][t] = entrada;
                    }
                }

                if (primProd.has('&')) {
                    for (const t of sig[A]) {
                        const entrada = `${A} -> ${prod}`;
                        if (this.tablaM[A][t] && this.tablaM[A][t] !== entrada) {
                            this.colisiones.push({ nt: A, terminal: t, conflicto: [this.tablaM[A][t], entrada] });
                        }
                        this.tablaM[A][t] = entrada;
                    }
                }

                if (prod.trim() === '&') {
                    for (const t of sig[A]) {
                        const entrada = `${A} -> &`;
                        this.tablaM[A][t] = this.tablaM[A][t] || entrada;
                    }
                }
            }
        }
    }

    getTablaM() { return this.tablaM; }
    getColisiones() { return this.colisiones; }
    hayColisiones() { return this.colisiones.length > 0; }

    getEntrada(nt, terminal) {
        return (this.tablaM[nt] && this.tablaM[nt][terminal]) || null;
    }
}

class Ll1 {
    constructor(datos) {
        this.gramatica = new Gramatica(datos);
        this.gSVicio = new GSVicio(this.gramatica);
        this.primero = new Primero(this.gSVicio);
        this.siguiente = new Siguiente(this.gSVicio, this.primero);
        this.tablaM = new TablaM(this.gSVicio, this.primero, this.siguiente);
    }

    hayColisiones() { return this.tablaM.hayColisiones(); }
    getColisiones() { return this.tablaM.getColisiones(); }

    getGSVicio() { return this.gSVicio; }
    getTablaM() { return this.tablaM; }
    getPrimero() { return this.primero; }
    getSiguiente() { return this.siguiente; }

    verificarCadena(tokens) {
        const entrada = [...tokens, '$'];
        const stack = ['$', this.gSVicio.getNTInicial()];
        const pasos = [];
        let i = 0;

        const raiz = { simbolo: this.gSVicio.getNTInicial(), hijos: [] };
        const pilaArbol = [raiz];

        while (stack.length > 0) {
            const X = stack[stack.length - 1];
            const a = entrada[i];

            const paso = { pila: [...stack], entrada: entrada.slice(i), accion: '' };

            if (X === '$') {
                if (a === '$') {
                    paso.accion = 'ACEPTADA';
                    pasos.push(paso);
                    break;
                } else {
                    paso.accion = 'ERROR: entrada no terminó';
                    pasos.push(paso);
                    return { aceptada: false, pasos, arbol: null };
                }
            }

            if (esTerminal(X)) {
                if (X === a) {
                    paso.accion = `Emparejar '${X}'`;
                    stack.pop();
                    pilaArbol.pop();
                    i++;
                } else {
                    paso.accion = `ERROR: esperaba '${X}', encontró '${a}'`;
                    pasos.push(paso);
                    return { aceptada: false, pasos, arbol: null };
                }
            } else {
                const entrada_tabla = this.tablaM.getEntrada(X, a);
                if (!entrada_tabla) {
                    paso.accion = `ERROR: M[${X}, ${a}] vacío`;
                    pasos.push(paso);
                    return { aceptada: false, pasos, arbol: null };
                }

                const rhs = entrada_tabla.split('->')[1].trim();
                paso.accion = entrada_tabla;
                stack.pop();
                const nodoActual = pilaArbol.pop();

                if (rhs !== '&') {
                    const rhsSyms = rhs.split(/\s+/);
                    for (let k = rhsSyms.length - 1; k >= 0; k--) {
                        const hijo = { simbolo: rhsSyms[k], hijos: [] };
                        nodoActual.hijos.unshift(hijo);
                        stack.push(rhsSyms[k]);
                        pilaArbol.push(hijo);
                    }
                } else {
                    nodoActual.hijos.push({ simbolo: 'ε', hijos: [] });
                }
            }

            pasos.push(paso);
        }

        return { aceptada: true, pasos, arbol: raiz };
    }

    resumen() {
        const prim = {};
        for (const [k, v] of Object.entries(this.primero.getPrimeros())) {
            prim[k] = [...v];
        }
        const sig = {};
        for (const [k, v] of Object.entries(this.siguiente.getSiguientes())) {
            sig[k] = [...v];
        }
        return {
            terminales: this.gSVicio.getTerminales(),
            noTerminales: this.gSVicio.getNoTerminales(),
            inicial: this.gSVicio.getNTInicial(),
            producciones: this.gSVicio.getProducciones(),
            primeros: prim,
            siguientes: sig,
            tablaM: this.tablaM.getTablaM(),
            colisiones: this.tablaM.getColisiones()
        };
    }
}

module.exports = { Ll1, Gramatica, GSVicio, Primero, Siguiente, TablaM };