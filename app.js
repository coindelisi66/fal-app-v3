const contractAddress = "BURAYA_DEPLOY_ADRESINI_EKELE"; // Adım 5'te deploy sonrası ekle
const contractABI = [
    {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "anonymous": false,
        "inputs": [
            {"indexed": false, "internalType": "address", "name": "user", "type": "address"},
            {"indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256"},
            {"indexed": false, "internalType": "string", "name": "falType", "type": "string"}
        ],
        "name": "PaymentReceived",
        "type": "event"
    },
    {
        "inputs": [],
        "name": "collectionAddress",
        "outputs": [{"internalType": "address", "name": "", "type": "address"}],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "address", "name": "user", "type": "address"}],
        "name": "getFalResult",
        "outputs": [{"internalType": "string", "name": "", "type": "string"}],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "owner",
        "outputs": [{"internalType": "address", "name": "", "type": "address"}],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "string", "name": "falType", "type": "string"},
            {"internalType": "string", "name": "falResult", "type": "string"}
        ],
        "name": "requestFal",
        "outputs": [],
        "stateMutability": "payable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "withdraw",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "address", "name": "", "type": "address"}],
        "name": "falResults",
        "outputs": [{"internalType": "string", "name": "", "type": "string"}],
        "stateMutability": "view",
        "type": "function"
    }
];

let web3, contract, userAddress;

async function connectWallet() {
    if (window.ethereum) {
        web3 = new Web3(window.ethereum);
        try {
            // Base ağına geç (Chain ID 8453)
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: '0x2105' }],
            });
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            userAddress = (await web3.eth.getAccounts())[0];
            contract = new web3.eth.Contract(contractABI, contractAddress);
            document.getElementById('falButton').disabled = false;
            document.getElementById('result').innerHTML = `<p>Cüzdan bağlandı: ${userAddress.slice(0,6)}...${userAddress.slice(-4)}</p>`;
        } catch (error) {
            if (error.code === 4902) {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [{
                        chainId: '0x2105',
                        chainName: 'Base Mainnet',
                        rpcUrls: ['https://mainnet.base.org'],
                        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
                        blockExplorerUrls: ['https://basescan.org']
                    }],
                });
                await connectWallet();
            } else {
                document.getElementById('result').innerText = `Hata: ${error.message}`;
            }
        }
    } else {
        document.getElementById('result').innerText = 'MetaMask kurulu değil! Lütfen yükle.';
    }
}

async function requestFal() {
    const falType = document.getElementById('falType').value;
    const birthDate = document.getElementById('birthDate').value;
    const question = document.getElementById('question').value;

    if (!birthDate) {
        document.getElementById('result').innerText = 'Doğum tarihi girin!';
        return;
    }

    let falResult = '';

    if (falType === 'tarot') {
        try {
            const res = await fetch('https://tarotapi.dev/api/v1/cards/random?n=3');
            const cards = await res.json();
            falResult = `Tarot: ${cards.cards[0].name} (${cards.cards[0].meaning_up}). ${cards.cards[1].name}. ${cards.cards[2].name}. Genel: Yeni fırsatlar!`;
        } catch (e) {
            falResult = 'Tarot: Üç kart - Değişim, aşk, başarı. Tekrar dene!';
        }
    } else if (falType === 'harita') {
        falResult = `Doğum Haritası (${birthDate}): Güneş Boğa - Kararlısın. Ay Yengeç - Duygusal. Profesyonel danış!';
    } else if (falType === 'iliski') {
        falResult = `İlişki (${question || 'Genel'}): Uyum %80, iletişim anahtar. Aşıklar kartı!';
    }

    try {
        document.getElementById('result').innerText = 'İşleniyor...';
        await contract.methods.requestFal(falType, falResult).send({
            from: userAddress,
            value: web3.utils.toWei('0.0003', 'ether')
        });
        document.getElementById('result').innerHTML = `<p>Falın: ${falResult}</p><p>Ödeme alındı, bağışlar manuel gönderilecek! ❤️🧩</p>`;
    } catch (error) {
        document.getElementById('result').innerText = `Hata: ${error.message}. 0.0003 ETH?`;
    }
}

window.addEventListener('load', () => {
    if (window.ethereum && window.ethereum.chainId !== '0x2105') {
        alert('Base ağına geçin (MetaMask > Networks > Base Mainnet)!');
    }
});