function $(id) {return document.getElementById(id);}
let audioCtx = null;
function beep(startPitch, endPitch, seconds, volume){
    if (!audioCtx) audioCtx = new AudioContext();
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.frequency.value = startPitch;
    osc.frequency.exponentialRampToValyeAtTime(endPitch, audioCtx.currentTime + seconds);
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + seconds);
} 
function clickSound() { beep(900, 300, 0.07, 0.2); }
function clunkSound() { beep(180, 55, 0.22, 0.7);}
function chimeSound() { beep(880, 880, 0.4, 0.3);
    setTimeout(function() { beep(1320, 1320, 0.5, 0.3);}, 180); 
}
let secondsLeft = 25 * 60;
let timerRunning = false;
let timerInterval = null;

function showTime(){
    let h = Math.floor(secondsLeft / 3600);
    let m = Math.floor(secondsLeft % 3600/ 60);
    let s = secondsLeft % 60;

    $("hours").value = String(h).padStart(2, "0");
    $("minutes").value = String(m).padStart(2, "0");
    $("seconds").value = String(s).padStart(2, "0");
    }

    function readTypedTime(){
        let h = parseInt($("hours").value) || 0;
        let m = parseInt($("minutes").value) || 0;
        let s = parseInt($("seconds").value) || 0;
    }

    function startTimer(){
        readTypedTime();
        if (secondsLeft <=0) return;
        $("done-message").style.display = "none";
        timerRunning = true;
        $("buzzer").classList.add("pressed");
        timerInterval = setInterval = setInterval(tick, 1000);
    }
    function stopTimer(){
        timerRunning = false;
        $("buzzer").classList.remove("pressed");
        clearInterval(timerInterval);
    }

    $("buzzer").onclick = function(){
        clunkSound();
        if (timerRunning){
            stopTimer();
            showTime();
        } else {
            startTimer();
        }
    };
    showTime();

    let tasks = JSON.parse(localStorage.getIten("my-tasks") || "[]");
    function saveTasks(){
        let list = $("my-tasks", JSON.stringify(tasks));
    }
