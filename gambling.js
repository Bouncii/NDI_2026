let money = 0;

function generateRandomNumber(minValue, maxValue) {
  return Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
}

function random3() {
  const a = generateRandomNumber(0, 5);
  const b = generateRandomNumber(0, 5);
  const c = generateRandomNumber(0, 5);
  return [a, b, c];
}

function launchMachine(currentMoney) {
  const [a, b, c] = random3();

  if (a === b && b === c) {
    currentMoney += 100;
  } else if (a === b || b === c || a === c) {
    currentMoney += 50;
  } else {
    currentMoney -= 10;
  }

  return currentMoney;
}

for (let i = 0; i < 10; i++) {
  money = launchMachine(money);
  console.log(money);
}




function generateRandomNumber(minValue, maxValue) {
  return Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
}

function fortuneWheel() {
  return generateRandomNumber(0, 10);
}

function launchFortuneWheel(currentMoney) {
  const roll = fortuneWheel();

  if (roll === 10 || roll === 4) {
    currentMoney += 150;
  } else if (roll === 9 || roll === 2) {
    currentMoney += 50;
  } else if (roll === 0) {
    console.log("lose");
  } else if (roll === 8 || roll === 1) {
    currentMoney += 20;
  } else if (roll === 7 || roll === 3) {
    currentMoney -= 100;
  } else if (roll === 6 || roll === 5) {
    console.log("relaunch");
    currentMoney = launchFortuneWheel(currentMoney);
  }

  return currentMoney;
}

for (let i = 0; i < 1; i++) {
  money = launchFortuneWheel(money);
  console.log(money);
}