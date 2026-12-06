let boxes = document.querySelectorAll('.box');
let resetButton = document.querySelector('#reset');
let newgamebutton = document.querySelector('#new-button');
let messagecontainer = document.querySelector('.message-container');
let message = document.querySelector('#message');
let turn  =  true;
let count = 0;
const resetGame = ()=>{
    boxes.forEach((box)=>{
        turn = true;
        count = 0;
        enableBoxes();
        messagecontainer.classList.add('hide');
    });

};
let arr = [""]
let winnpattren=[
    [0,1,2],
    [0,3,6],
    [0,4,8],
    [1,4,7],
    [2,5,8],
    [2,4,6],
    [3,4,5],
    [6,7,8]
];
boxes.forEach((box,index)=>{
    box.addEventListener('click',()=>{
        console.log("clicked");
        count++;
        console.log(count);
        if(turn){
            box.innerText = "X";
            box.classList.add('x');
            turn = false;
    
        }else{
            box.innerText = "O";
            box.classList.add('o');
            turn = true;
        }
        box.disabled = true;
        checkWinner();
    })
});
//btn1.removeEventListener('click', handler3);
const disableBoxes = ()=>{
    for(let box of boxes){
        box.disabled = true;
    }   
};

const enableBoxes = ()=>{
    for(let box of boxes){
        box.disabled = false;
        box.innerText = "";
        box.classList.remove('x', 'o');
    }   
};


const showwinner  = (winner)=>{
    message.innerText = `Congradulations ,Winner is ${winner}`;
    messagecontainer.classList.remove('hide');
    disableBoxes();
};  
const checkWinner = ()=>{
    for(let pattern of winnpattren){
             let position1 = boxes[pattern[0]].innerText;
             let position2 = boxes[pattern[1]].innerText;
             let position3 = boxes[pattern[2]].innerText;

        if(position1 != "" && position2 != "" && position3 !=""){     
            if(position1==position2 && position2==position3){
                showwinner(position1);
                return ;
            }
        } 
    }
        if(count===9){
            message.innerText = "Game is a draw!";
            messagecontainer.classList.remove('hide');
            disableBoxes();
        }

    
};


newgamebutton.addEventListener('click',()=>{
    resetGame();
});
    
resetButton.addEventListener('click',()=>{
    resetGame();
});


