%{
    const { Ll1 }          = require('./ll1/LL1');
    const RecorridoArbol   = require('./interprete/RecorridoArbol');
    const path             = require('path');
    const fs               = require('fs');

    let terminalesDeclarados   = {}; 
    let noTerminalesDeclarados = {};  
    let simboloInicial         = null;
    let producciones           = [];  
    let errores                = [];  

    function agregarError(tipo, msg, linea, col) {
        errores.push({ tipo, mensaje: msg, linea, columna: col });
    }

    function resetear() {
        terminalesDeclarados   = {};
        noTerminalesDeclarados = {};
        simboloInicial         = null;
        producciones           = [];
        errores                = [];
    }

%}

%lex
%options case-sensitive

%%
\s+                                         /* espacio en blanco, saltos de linea*/
"#".*                                       /* comentario una linea */
[/][*][*][^*]*[*]+([^/*][^*]*[*]+)*[/]     /* comentario bloque */
"Wison"                                     return "wison"
"¿"                                         return "open_mark"
"Lex"                                       return "lex"
"{{:"                                       return "open_syntax";
"{:"                                        return "open_lex"
":}}"                                       return "close_syntax";
":}"                                        return "close_lex"
"Terminal"                                  return "terminal"
"$_"([a-zA-Z])([a-zA-Z0-9_])*              return "id_terminal";
"<-"                                        return "asignacion";
";"                                         return "punto_coma";
"Syntax"                                    return "syntax";
"No_Terminal"                               return "no_terminal";
"%_"([a-zA-Z])([a-zA-Z0-9_])*              return "id_no_terminal";
"Initial_Sim"                               return "initial_sim";
"<="                                        return "asig_prod";
"?Wison"                                    return "close_wison";
"["                                         return "lllave";
"]"                                         return "rllave";
"-"                                         return "guion";
"("                                         return "lparen";
")"                                         return "rparen";
"*"                                         return "kleene";
"+"                                         return "positiva";
"?"                                         return "clausula";
"|"                                         return "or";
"{"                                         return "lcorch";
"}"                                         return "rcorch";
":"                                         return "dos_puntos";
"Wison¿"                                    return "open_wison";
"'"([^']*)"'"                               { yytext = yytext.slice(1,-1); return "literal" }
[0-9]                                       return "numero";
<<EOF>>                                     return 'EOF';
.                                           { agregarError('LEXICO', 'Caracter no admitido: '+ yytext, yylloc.first_line, yylloc.first_column); }

/lex

%start LISTA_INICIOS
%%

LISTA_INICIOS
    : INICIO EOF {}
    ;

INICIO
    : ESTRUC_WISON_OPEN GRAMATICA_W ESTRUC_WISON_CLOSE 
    {
        if(errores.length === 0){
            console.log('Completado');
        } else {
            console.log('Errores: '+ errores.length + ' error(es)');
        }
    }
    ;

ESTRUC_WISON_OPEN
    : open_wison { resetear(); }
    | wison open_mark { resetear(); }
    ;

ESTRUC_WISON_CLOSE
    : close_wison
    | clausula wison
    ;

GRAMATICA_W
    : ESTRUC_LEX ESTRUC_SYNTAX
    ;

ESTRUC_LEX
    : lex APERTURA_LEX INICIOS_LEX CIERRIE_LEX
    ;

APERTURA_LEX
    : open_lex
    | lcorch dos_puntos
    ;

CIERRIE_LEX
    : close_lex
    | dos_puntos rcorch
    ;

INICIOS_LEX
    : INICIOS_LEX INICIO_LEX
    | INICIO_LEX
    ;                            

INICIO_LEX
    : terminal id_terminal asignacion ESTRUC_TERMINAL punto_coma
    {
        /* Bloque propio para evitar colision de 'const' con otras reglas */
        (function() {
            var _nombre = $2;
            var _expr   = $4;
            if (terminalesDeclarados[_nombre]) {
                agregarError('SEMANTICO', 'Terminal ya declarado: ' + _nombre, @2.first_line, @2.first_column);
            } else {
                terminalesDeclarados[_nombre] = _expr;
            }
        })();
    }
    ;

ESTRUC_TERMINAL
    : literal          { $$ = $1; }
    | OPCIONES_RANGO   { $$ = $1; }
    ;

OPCIONES_RANGO
    : lllave FORMAS_RANGO rllave ACCIONES_EXTRA { $$ = '[' + $2 + ']' + $4; }
    | lllave FORMAS_RANGO rllave                { $$ = '[' + $2 + ']'; }
    ;

ACCIONES_EXTRA
    : kleene   { $$ = '*'; }
    | positiva { $$ = '+'; }
    | clausula { $$ = '?'; }
    ;

FORMAS_RANGO
    : numero guion numero { $$ = $1 + '-' + $3; }
    ;

ESTRUC_SYNTAX
    : syntax APERTURA_SYNTAX INICIOS_NO_TERMINAL INICIO_PROD CIERRE_SYNTAX
    ;

APERTURA_SYNTAX
    : open_syntax
    | lcorch lcorch dos_puntos
    ;

CIERRE_SYNTAX
    : close_syntax
    | dos_puntos rcorch rcorch
    ;

INICIOS_NO_TERMINAL
    : INICIOS_NO_TERMINAL INICIO_NO_TERMINAL
    | INICIO_NO_TERMINAL
    ;

INICIO_NO_TERMINAL
    : no_terminal id_no_terminal punto_coma
    {
        (function() {
            var _nombre = $2;
            if (noTerminalesDeclarados[_nombre]) {
                agregarError('SEMANTICO', 'No-Terminal repetido: ' + _nombre, @2.first_line, @2.first_column);
            } else {
                noTerminalesDeclarados[_nombre] = true;
            }
        })();
    }
    ;

INICIO_PROD
    : initial_sim id_no_terminal punto_coma PRODUCCIONES
    {
        (function() {
            var _ini = $2;
            if (!noTerminalesDeclarados[_ini]) {
                agregarError('SEMANTICO', 'Símbolo inicial no declarado: ' + _ini, @2.first_line, @2.first_column);
            } else {
                simboloInicial = _ini;
            }

            if (errores.length === 0) {
                var datosLL1 = {
                    terminales:   Object.keys(terminalesDeclarados),
                    noTerminales: Object.keys(noTerminalesDeclarados),
                    inicial:      simboloInicial,
                    producciones: {}
                };

                for (var i = 0; i < producciones.length; i++) {
                    var prod = producciones[i];
                    if (!datosLL1.producciones[prod.cabeza]) {
                        datosLL1.producciones[prod.cabeza] = [];
                    }
                    for (var j = 0; j < prod.alternativas.length; j++) {
                        datosLL1.producciones[prod.cabeza].push(prod.alternativas[j]);
                    }
                }

                var nts = datosLL1.noTerminales;
                for (var k = 0; k < nts.length; k++) {
                    if (!datosLL1.producciones[nts[k]]) {
                        datosLL1.producciones[nts[k]] = [];
                    }
                }

                try {
                    var ll1     = new Ll1(datosLL1);
                    var resumen = ll1.resumen();

                    if (ll1.hayColisiones()) {
                        agregarError('SEMANTICO',
                            'La gramática tiene colisiones en la tabla M (no es LL(1)): ' +
                            JSON.stringify(ll1.getColisiones()), 0, 0);
                    } else {
                        guardarWison(datosLL1, resumen, ll1);
                    }
                } catch(e) {
                    agregarError('SEMANTICO', 'Error en algoritmo LL(1): ' + e.message, 0, 0);
                }
            }

            $$ = { errores: errores, simboloInicial: simboloInicial, producciones: producciones };
        })();
    }
    ;

PRODUCCIONES
    : PRODUCCIONES PRODS
    | PRODS
    ;

PRODS
    : id_no_terminal asig_prod PRODS_OR punto_coma
    {
        (function() {
            var _cabeza = $1;
            if (!noTerminalesDeclarados[_cabeza]) {
                agregarError('SEMANTICO', 'No-Terminal no declarado: ' + _cabeza, @1.first_line, @1.first_column);
            }
            producciones.push({ cabeza: _cabeza, alternativas: $3 });
        })();
    }
    ;

PRODS_OR
    : PRODS_OR or PRODS_SIMPLE { $$ = $1.concat([$3]); }
    | PRODS_SIMPLE             { $$ = [$1]; }
    ;

PRODS_SIMPLE
    : PRODS_SIMPLE PRODS_SIMPLE_1 { $$ = $1.concat([$2]); }
    | PRODS_SIMPLE_1              { $$ = [$1]; }
    ;

PRODS_SIMPLE_1
    : id_terminal
    {
        (function() {
            var _t = $1;
            if (!terminalesDeclarados[_t]) {
                agregarError('SEMANTICO', 'Terminal no declarado: ' + _t, @1.first_line, @1.first_column);
            }
            $$ = _t;
        })();
    }
    | id_no_terminal
    {
        (function() {
            var _nt = $1;
            if (!noTerminalesDeclarados[_nt]) {
                agregarError('SEMANTICO', 'No-Terminal no declarado: ' + _nt, @1.first_line, @1.first_column);
            }
            $$ = _nt;
        })();
    }
    ;

%%

function guardarWison(datosLL1, resumen, ll1, nombre) {
    var carpeta = path.join(__dirname, 'Persistencia');
    if (!fs.existsSync(carpeta)) {
        fs.mkdirSync(carpeta, { recursive: true });
    }

    var nombreArchivo = (nombre || ('gramatica_' + Date.now())) + '.wison';
    var rutaArchivo   = path.join(carpeta, nombreArchivo);

    var htmlProducciones = generarHTMLProducciones(datosLL1, resumen);

    var contenidoWison = {
        lex: {
            rules: Object.entries(datosLL1.terminales.reduce(function(acc, t) {
                var expr = t.replace(/^\$_/, '');
                acc[t] = expr;
                return acc;
            }, {})).map(function(par) { return [par[1], "return '" + par[0] + "';"]; })
        },
        bnf: construirBNF(resumen),
        meta: {
            inicial:      datosLL1.inicial,
            terminales:   datosLL1.terminales,
            noTerminales: resumen.noTerminales,
            producciones: resumen.producciones,
            primeros:     resumen.primeros,
            siguientes:   resumen.siguientes,
            tablaM:       resumen.tablaM
        },
        visualizacion: htmlProducciones
    };

    fs.writeFileSync(rutaArchivo, JSON.stringify(contenidoWison, null, 2), 'utf8');
    return rutaArchivo;
}

function construirBNF(resumen) {
    var bnf = {};
    var nts = Object.keys(resumen.producciones);
    for (var i = 0; i < nts.length; i++) {
        var nt = nts[i];
        bnf[nt] = resumen.producciones[nt].map(function(p) { return p === '&' ? '' : p; });
    }
    return bnf;
}

function generarHTMLProducciones(datosLL1, resumen) {
    var html = '<div id="jstree_producciones"><ul>';
    html += '<li data-jstree=\'{"opened":true}\'><b>Gramática LL(1)</b><ul>';

    var nts = resumen.noTerminales;
    for (var i = 0; i < nts.length; i++) {
        var nt    = nts[i];
        var prods = resumen.producciones[nt] || [];
        html += '<li data-jstree=\'{"opened":true}\'>' + nt + '<ul>';
        for (var j = 0; j < prods.length; j++) {
            html += '<li>' + (prods[j] === '&' ? 'ε' : prods[j]) + '</li>';
        }
        html += '</ul></li>';
    }

    html += '</ul></li></ul></div>';
    return html;
}

if (typeof module !== 'undefined') {
    module.exports.guardarWison = guardarWison;
    module.exports.getErrores   = function() { return errores; };
    module.exports.resetear     = resetear;
}
