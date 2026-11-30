
let juego;

let imagenInicio;
let imagenCreditos;
let imagenVictoria;
let imagenDerrota;


// CARGAR IMÁGENES
function preload() {
  imagenInicio = loadImage("Data/Inicio.png");
  imagenCreditos = loadImage("Data/Creditos.png");
  imagenVictoria = loadImage("Data/Victoria.png");
  imagenDerrota = loadImage("Data/Derrota.png");
}


// INICIAR JUEGO
function setup() {
  createCanvas(800, 400);
  juego = new Juego();
}


// DIBUJAR Y ACTUALIZAR
function draw() {
  background(240, 220, 190);
  juego.dibujar();
  juego.actualizar();
}


// DETECTAR CLIC
function mousePressed() {
  juego.clic(mouseX, mouseY);
}


// CLASE 1: JUEGO
class Juego {

  constructor() {
    this.estado = "inicio";
    this.puntos = 0;
    this.vidas = 4;

    this.personaje = new Personaje();
    this.caldero = new Caldero();
    this.ingredientes = [];
  }


  actualizar() {

    if (this.estado !== "jugando") return;

    this.personaje.mover();

    if (frameCount % 50 === 0) {
      this.ingredientes.push(new Ingrediente());
    }

    for (let i = this.ingredientes.length - 1; i >= 0; i--) {

      let obj = this.ingredientes[i];
      obj.mover();

      if (obj.colisiona(this.personaje)) {

        if (obj.bueno) {
          this.puntos++;
        } else {
          this.vidas--;
        }

        this.ingredientes.splice(i, 1);

      } else if (obj.y > height) {

        if (obj.bueno) {
          this.vidas--;
        }

        this.ingredientes.splice(i, 1);
      }
    }

    if (this.puntos >= 25) {
      this.estado = "victoria";
    }

    if (this.vidas <= 0) {
      this.estado = "derrota";
    }
  }


  dibujar() {

    if (this.estado === "inicio") {
      this.pantallaInicio();
    }

    if (this.estado === "jugando") {
      this.pantallaJuego();
    }

    if (this.estado === "victoria" ||
        this.estado === "derrota") {
      this.pantallaFinal();
    }

    if (this.estado === "creditos") {
      this.pantallaCreditos();
    }
  }


  // PANTALLA INICIAL
  pantallaInicio() {

    image(imagenInicio, 0, 0, width, height);

    this.dibujarBoton("COMENZAR", 495, 330);
  }


  // PANTALLA DE JUEGO
  pantallaJuego() {

    this.personaje.dibujar();
    this.caldero.dibujar(this.personaje.x);

    for (let obj of this.ingredientes) {
      obj.dibujar();
    }

    fill(50);
    textAlign(LEFT);
    textSize(18);

    text("Puntos: " + this.puntos, 20, 30);
    text("Vidas: " + this.vidas, 20, 55);
  }


  // PANTALLA FINAL
  pantallaFinal() {

    if (this.estado === "victoria") {
      image(imagenVictoria, 0, 0, width, height);
    } else {
      image(imagenDerrota, 0, 0, width, height);
    }

    this.dibujarBoton("CONTINUAR", 310, 340);
  }


  // PANTALLA DE CRÉDITOS
  pantallaCreditos() {

    image(imagenCreditos, 0, 0, width, height);

    this.dibujarBoton("VOLVER AL INICIO", 310, 340);
  }


  // DIBUJAR BOTONES
  dibujarBoton(texto, x, y) {

    fill(130, 85, 60);
    rect(x, y, 180, 45, 10);

    fill(255);
    textAlign(CENTER, CENTER);
    textSize(18);
    text(texto, x + 90, y + 22);
  }


  // DETECTAR CLICS
  clic(x, y) {

    // COMENZAR
    if (this.estado === "inicio" &&
        x > 495 && x < 675 &&
        y > 330 && y < 375) {

      this.reiniciar();
    }


    // CONTINUAR DESPUÉS DE GANAR O PERDER
    else if (
      (this.estado === "victoria" ||
       this.estado === "derrota") &&
      x > 310 && x < 490 &&
      y > 340 && y < 385
    ) {

      this.estado = "creditos";
    }


    // VOLVER AL INICIO DESDE CRÉDITOS
    else if (
      this.estado === "creditos" &&
      x > 310 && x < 490 &&
      y > 340 && y < 385
    ) {

      this.estado = "inicio";
    }
  }


  // REINICIAR PARTIDA
  reiniciar() {

    this.puntos = 0;
    this.vidas = 4;
    this.ingredientes = [];

    this.personaje = new Personaje();

    this.estado = "jugando";
  }
}


// CLASE 2: PERSONAJE
class Personaje {

  constructor() {
    this.x = 400;
  }

  mover() {

    if (keyIsDown(LEFT_ARROW)) this.x -= 5;
    if (keyIsDown(RIGHT_ARROW)) this.x += 5;

    this.x = constrain(this.x, 170, 630);
  }

  dibujar() {

    for (let i = -1; i <= 1; i += 2) {

      fill(140, 90, 60);
      ellipse(this.x + i * 55, 310, 55, 55);

      fill(240, 190, 150);
      ellipse(this.x + i * 55, 315, 35, 30);

      fill(255);
      ellipse(this.x + i * 55, 285, 30, 20);
    }
  }
}


// CLASE 3: CALDERO
class Caldero {

  dibujar(x) {

    fill(70);
    ellipse(x, 350, 140, 45);
    rect(x - 65, 325, 130, 25);
  }
}


// CLASE 4: INGREDIENTE
class Ingrediente {

  constructor() {

    this.x = random(180, 620);
    this.y = 0;

    this.bueno = random(1) < 0.55;

    this.velocidad = 3;
  }

  mover() {

    this.y += this.velocidad +
              floor(juego.puntos / 10) * 0.5;
  }

  dibujar() {

    if (this.bueno) {
      fill(50, 180, 70);
    } else {
      fill(220, 50, 50);
    }

    ellipse(this.x, this.y, 25, 25);
  }

  colisiona(personaje) {

    return this.y > 315 &&
           this.y < 350 &&
           this.x > personaje.x - 50 &&
           this.x < personaje.x + 50;
  }
}
