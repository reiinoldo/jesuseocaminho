// Aguardar o DOM carregar
document.addEventListener('DOMContentLoaded', () => {
    initGame();
});

function initGame() {
    // Configurações do Canvas
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const messageElement = document.getElementById('message');

    // Estado do jogo
    const game = {
        crossVisible: false,
        playerReachedJesus: false,
        animationFrame: 0
    };

    // Jogador (Menino)
    const player = {
        x: 100,
        y: 250,
        width: 30,
        height: 50,
        velocityX: 0,
        velocityY: 0,
        speed: 3,
        jumpPower: -15,
        gravity: 0.6,
        onGround: true,
        direction: 1 // 1 = direita, -1 = esquerda
    };

    // Cruz (Ponte)
    const cross = {
        x: 320,
        y: 150,
        width: 160,
        height: 200,
        visible: false
    };

    // Controles do teclado
    const keys = {};
    
    // Controle de videogame
    let gamepad = null;
    let crossButtonPressed = false; // Previne múltiplos triggers
    let tKeyPressed = false; // Previne múltiplos triggers da tecla T

    window.addEventListener('gamepadconnected', (e) => {
        gamepad = e.gamepad;
        messageElement.textContent = `🎮 Controle conectado: ${gamepad.id}`;
        console.log('Gamepad conectado:', gamepad.id);
    });

    window.addEventListener('gamepaddisconnected', (e) => {
        gamepad = null;
        messageElement.textContent = 'Controle desconectado';
        console.log('Gamepad desconectado');
    });

    // Função para ler inputs do gamepad
    function getGamepadInput() {
        if (!gamepad) return { left: false, right: false, jump: false, cross: false };
        
        const gamepads = navigator.getGamepads();
        const gp = gamepads[gamepad.index];
        
        if (!gp) return { left: false, right: false, jump: false, cross: false };
        
        // Direcional e analógico esquerdo
        const left = gp.buttons[14]?.pressed || gp.axes[0] < -0.5; // D-pad esquerda ou stick esquerdo
        const right = gp.buttons[15]?.pressed || gp.axes[0] > 0.5;  // D-pad direita ou stick esquerdo
        
        // Botões: A/X (pular) e Y/Triangle (cruz)
        const jump = gp.buttons[0]?.pressed || gp.buttons[1]?.pressed; // A ou B
        const cross = gp.buttons[2]?.pressed || gp.buttons[3]?.pressed; // X ou Y
        
        return { left, right, jump, cross };
    }

    window.addEventListener('keydown', (e) => {
        // Prevenir comportamento padrão de setas e espaço
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
        
        keys[e.code] = true;
        
        // Tecla T para toggle da cruz
        if (e.code === 'KeyT' && !tKeyPressed) {
            tKeyPressed = true;
            game.crossVisible = !game.crossVisible;
            cross.visible = !cross.visible;
            
            if (cross.visible) {
                messageElement.textContent = '✝️ A Cruz apareceu! Agora você pode atravessar!';
            } else {
                messageElement.textContent = '❌ A Cruz desapareceu! Pressione T novamente.';
            }
        }
        
        // Espaço para pular
        if (e.code === 'Space' && player.onGround) {
            player.velocityY = player.jumpPower;
            player.onGround = false;
        }
    });

    window.addEventListener('keyup', (e) => {
        // Prevenir comportamento padrão de setas e espaço
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
        
        keys[e.code] = false;
        
        // Reset do flag da tecla T
        if (e.code === 'KeyT') {
            tKeyPressed = false;
        }
    });

    // Função para desenhar montanha
    function drawMountain(x, y, width, height, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y + height);
        ctx.lineTo(x + width / 2, y);
        ctx.lineTo(x + width, y + height);
        ctx.closePath();
        ctx.fill();
        
        // Contorno
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    // Função para desenhar o menino
    function drawPlayer() {
        ctx.save();
        
        // Cabeça
        ctx.fillStyle = '#fcc8a3';
        ctx.beginPath();
        ctx.arc(player.x + player.width / 2, player.y + 12, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Corpo
        ctx.fillStyle = '#4169E1';
        ctx.fillRect(player.x + 7, player.y + 22, 16, 20);
        ctx.strokeRect(player.x + 7, player.y + 22, 16, 20);
        
        // Pernas
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(player.x + 8, player.y + 42, 6, 8);
        ctx.fillRect(player.x + 16, player.y + 42, 6, 8);
        
        // Olhos
        ctx.fillStyle = '#000';
        const eyeOffsetX = player.direction > 0 ? 2 : -2;
        ctx.beginPath();
        ctx.arc(player.x + player.width / 2 - 3 + eyeOffsetX, player.y + 10, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(player.x + player.width / 2 + 3 + eyeOffsetX, player.y + 10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    // Função para desenhar Jesus
    function drawJesus() {
        const jesusX = 670;
        const jesusY = 250;
        
        ctx.save();
        
        // Cabeça
        ctx.fillStyle = '#fcc8a3';
        ctx.beginPath();
        ctx.arc(jesusX + 15, jesusY + 12, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Cabelo
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.arc(jesusX + 15, jesusY + 8, 13, Math.PI, 0, true);
        ctx.fill();
        
        // Corpo (túnica clara)
        ctx.fillStyle = '#F5F5DC';
        ctx.beginPath();
        ctx.moveTo(jesusX, jesusY + 24);
        ctx.lineTo(jesusX + 30, jesusY + 24);
        ctx.lineTo(jesusX + 28, jesusY + 50);
        ctx.lineTo(jesusX + 2, jesusY + 50);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.stroke();
        
        // Braços abertos
        ctx.strokeStyle = '#fcc8a3';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(jesusX, jesusY + 28);
        ctx.lineTo(jesusX - 10, jesusY + 35);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(jesusX + 30, jesusY + 28);
        ctx.lineTo(jesusX + 40, jesusY + 35);
        ctx.stroke();
        
        // Olhos
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(jesusX + 10, jesusY + 10, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(jesusX + 20, jesusY + 10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Sorriso
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(jesusX + 15, jesusY + 12, 6, 0, Math.PI);
        ctx.stroke();
        
        // Auréola
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(jesusX + 15, jesusY + 5, 18, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.restore();
    }

    // Função para desenhar a cruz
    function drawCross() {
        if (!cross.visible) return;
        
        ctx.save();
        
        // Sombra da cruz
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(cross.x + 10, cross.y + cross.height + 5, cross.width - 20, 10);
        
        // Cruz marrom
        ctx.fillStyle = '#8B4513';
        
        // Poste vertical (60 pixels de largura, altura total)
        const verticalWidth = 60;
        const verticalX = cross.x + (cross.width - verticalWidth) / 2;
        ctx.fillRect(verticalX, cross.y, verticalWidth, cross.height);
        
        // Poste horizontal (largura total - 20, 50 pixels de altura)
        const horizontalHeight = 50;
        const horizontalY = cross.y + 60;
        ctx.fillRect(cross.x + 10, horizontalY, cross.width - 20, horizontalHeight);
        
        // Contornos
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 3;
        ctx.strokeRect(verticalX, cross.y, verticalWidth, cross.height);
        ctx.strokeRect(cross.x + 10, horizontalY, cross.width - 20, horizontalHeight);
        
        // Brilho divino
        const gradient = ctx.createRadialGradient(
            cross.x + cross.width / 2, cross.y + cross.height / 2, 20,
            cross.x + cross.width / 2, cross.y + cross.height / 2, 120
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(cross.x - 40, cross.y - 40, cross.width + 80, cross.height + 80);
        
        ctx.restore();
    }

    // Função para atualizar física do jogador
    function updatePlayer() {
        // Ler inputs do gamepad
        const gamepadInput = getGamepadInput();
        
        // Botão do gamepad para toggle da cruz
        if (gamepadInput.cross && !crossButtonPressed) {
            game.crossVisible = !game.crossVisible;
            cross.visible = !cross.visible;
            
            if (cross.visible) {
                messageElement.textContent = '✝️ A Cruz apareceu! Agora você pode atravessar!';
            } else {
                messageElement.textContent = '❌ A Cruz desapareceu! Aperte X/Y novamente.';
            }
            
            crossButtonPressed = true;
        } else if (!gamepadInput.cross) {
            crossButtonPressed = false;
        }
        
        // Movimento horizontal (teclado ou gamepad)
        if (keys['ArrowLeft'] || gamepadInput.left) {
            player.velocityX = -player.speed;
            player.direction = -1;
        } else if (keys['ArrowRight'] || gamepadInput.right) {
            player.velocityX = player.speed;
            player.direction = 1;
        } else {
            player.velocityX = 0;
        }
        
        // Pular (teclado ou gamepad)
        if ((keys['Space'] || gamepadInput.jump) && player.onGround) {
            player.velocityY = player.jumpPower;
            player.onGround = false;
        }
        
        // Aplicar gravidade
        player.velocityY += player.gravity;
        
        // Atualizar posição
        player.x += player.velocityX;
        player.y += player.velocityY;
        
        // Checar chão da montanha esquerda
        if (player.x < 200 && player.y >= 250) {
            player.y = 250;
            player.velocityY = 0;
            player.onGround = true;
        }
        // Checar chão da montanha direita
        else if (player.x > 600 && player.y >= 250) {
            player.y = 250;
            player.velocityY = 0;
            player.onGround = true;
            
            // Jogador chegou até Jesus!
            if (!game.playerReachedJesus && player.x > 650) {
                game.playerReachedJesus = true;
                messageElement.textContent = '🙏 Você chegou! Jesus é o único Caminho, a Verdade e a Vida!';
            }
        }
        // Checar se está sobre a cruz
        else if (cross.visible && 
                 player.x + player.width > cross.x + 20 && 
                 player.x < cross.x + cross.width - 20 && 
                 player.y + player.height >= cross.y + 60 && 
                 player.y + player.height <= cross.y + 120) {
            player.y = cross.y + 60 - player.height;
            player.velocityY = 0;
            player.onGround = true;
        }
        // Cair no abismo
        else if (player.y > 600) {
            // Reset posição
            player.x = 100;
            player.y = 250;
            player.velocityY = 0;
            player.onGround = true;
            if (!cross.visible) {
                const controlText = gamepad ? 'X/Y' : 'T';
                messageElement.textContent = `❌ Você não pode atravessar sozinho! Pressione ${controlText} para a Cruz.`;
            }
        } else {
            player.onGround = false;
        }
        
        // Limites horizontais
        if (player.x < 0) player.x = 0;
        if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;
    }

    // Função principal de desenho
    function draw() {
        // Limpar canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Céu
        const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(1, '#E0F6FF');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Nuvens
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(100, 80, 30, 0, Math.PI * 2);
        ctx.arc(130, 80, 35, 0, Math.PI * 2);
        ctx.arc(160, 80, 30, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(600, 120, 25, 0, Math.PI * 2);
        ctx.arc(625, 120, 30, 0, Math.PI * 2);
        ctx.arc(650, 120, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Fundo do abismo
        ctx.fillStyle = '#2C1810';
        ctx.fillRect(0, 550, canvas.width, 50);
        
        // Montanha esquerda
        drawMountain(0, 300, 250, 250, '#228B22');
        
        // Montanha direita
        drawMountain(600, 300, 200, 250, '#228B22');
        
        // Abismo
        const abyssGradient = ctx.createLinearGradient(250, 0, 600, 0);
        abyssGradient.addColorStop(0, 'rgba(0, 0, 0, 0.3)');
        abyssGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.5)');
        abyssGradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        ctx.fillStyle = abyssGradient;
        ctx.fillRect(250, 300, 350, 250);
        
        // Desenhar cruz (antes do jogador para profundidade)
        drawCross();
        
        // Desenhar personagens
        drawPlayer();
        drawJesus();
        
        // Texto no topo se cruz não estiver visível
        if (!cross.visible && !game.playerReachedJesus) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, canvas.width, 40);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px Arial';
            ctx.textAlign = 'center';
            const controlText = gamepad ? 'X/Y' : 'T';
            ctx.fillText(`Tente chegar do outro lado... ou aperte ${controlText} para a Cruz`, canvas.width / 2, 25);
        }
        
        // Indicador de controle conectado
        if (gamepad) {
            ctx.fillStyle = 'rgba(0, 200, 0, 0.8)';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'right';
            ctx.fillText('🎮 Controle conectado', canvas.width - 10, 20);
        }
        
        game.animationFrame++;
    }

    // Loop do jogo
    function gameLoop() {
        updatePlayer();
        draw();
        requestAnimationFrame(gameLoop);
    }

    // Função para reiniciar o jogo
    function restartGame() {
        // Reset do jogador
        player.x = 100;
        player.y = 250;
        player.velocityX = 0;
        player.velocityY = 0;
        player.onGround = true;
        player.direction = 1;
        
        // Reset da cruz
        cross.visible = false;
        
        // Reset do estado do jogo
        game.crossVisible = false;
        game.playerReachedJesus = false;
        game.animationFrame = 0;
        
        // Reset das teclas
        for (let key in keys) {
            keys[key] = false;
        }
        tKeyPressed = false;
        crossButtonPressed = false;
        
        // Mensagem inicial
        messageElement.textContent = 'Jogo reiniciado! Use as setas para mover e Espaço para pular.';
        
        // Dar foco ao canvas
        canvas.focus();
    }
    
    // Botão de reiniciar
    const restartButton = document.getElementById('restartButton');
    restartButton.addEventListener('click', restartGame);
    
    // Iniciar o jogo
    messageElement.textContent = 'Use as setas/analógico para mover e Espaço/A para pular. Conecte um controle para jogar!';
    
    // Dar foco ao body para capturar eventos de teclado
    document.body.focus();
    
    // Dar foco ao canvas quando clicado
    canvas.addEventListener('click', () => {
        canvas.focus();
    });
    
    // Dar foco inicial ao canvas
    canvas.focus();
    
    gameLoop();
}
