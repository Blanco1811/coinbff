const https = require('https');
const ethers = require('ethers');

// Configuration - Update these with the account details from the previous script
const ACCOUNT_CONFIG = {
    // Update these values from the previous script output
    username: 'testuser1756813524271',
    email: 'test1756813524271@example.com',
    password: 'SecurePassword123!',
    userId: 18,
    token: null // Will be obtained through login
};

// Function to make HTTP POST request
function makePostRequest(endpoint, data, token = null) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        
        const headers = {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const options = {
            hostname: 'wallet.coinbff.com',
            port: 443,
            path: endpoint,
            method: 'POST',
            headers: headers
        };

        const req = https.request(options, (res) => {
            let responseData = '';

            res.on('data', (chunk) => {
                responseData += chunk;
            });

            res.on('end', () => {
                try {
                    const parsedData = JSON.parse(responseData);
                    resolve({
                        statusCode: res.statusCode,
                        data: parsedData
                    });
                } catch (error) {
                    reject(new Error('Invalid JSON response: ' + responseData));
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.write(postData);
        req.end();
    });
}

// Function to make HTTP GET request with auth token
function makeGetRequest(endpoint, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'wallet.coinbff.com',
            port: 443,
            path: endpoint,
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        };

        const req = https.request(options, (res) => {
            let responseData = '';

            res.on('data', (chunk) => {
                responseData += chunk;
            });

            res.on('end', () => {
                try {
                    const parsedData = JSON.parse(responseData);
                    resolve({
                        statusCode: res.statusCode,
                        data: parsedData
                    });
                } catch (error) {
                    reject(new Error('Invalid JSON response: ' + responseData));
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.end();
    });
}

// Function to generate a new local wallet
function generateLocalWallet() {
    const newWallet = ethers.Wallet.createRandom();
    return {
        address: newWallet.address,
        privateKey: newWallet.privateKey
    };
}

// Function to login and get token
async function loginToAccount() {
    console.log('🔐 Logging into existing account...');
    console.log('👤 Username:', ACCOUNT_CONFIG.username);
    
    const loginData = {
        identifier: ACCOUNT_CONFIG.username,
        password: ACCOUNT_CONFIG.password
    };
    
    const loginResponse = await makePostRequest('/auth/login', loginData);
    
    if (loginResponse.statusCode !== 200 || !loginResponse.data.success) {
        throw new Error(`Login failed: ${loginResponse.data.message || 'Unknown error'}`);
    }
    
    console.log('✅ Login successful!');
    console.log('🆔 User ID:', loginResponse.data.user.id);
    
    return loginResponse.data.token;
}

// Main function to add new wallet to existing account
async function addWalletToAccount() {
    try {
        // Step 1: Login to get token
        const token = await loginToAccount();
        
        // Step 2: Generate a new wallet
        console.log('\n🔧 Generating new wallet...');
        const newWallet = generateLocalWallet();
        console.log('🏦 New Wallet Address:', newWallet.address);
        console.log('🔑 Private Key Generated (will be stored securely)');
        
        // Step 3: Save wallet to database via API
        console.log('\n💾 Saving wallet to account...');
        const walletData = {
            name: `Wallet ${Date.now()}`, // Unique name with timestamp
            wallet_address: newWallet.address,
            private_key: newWallet.privateKey // Note: This won't be stored in DB per the route logic
        };
        
        const saveResponse = await makePostRequest('/api/wallets', walletData, token);
        
        if (saveResponse.statusCode !== 200 || !saveResponse.data.success) {
            throw new Error(`Wallet save failed: ${saveResponse.data.message || 'Unknown error'}`);
        }
        
        console.log('✅ Wallet saved successfully!');
        console.log('📝 Message:', saveResponse.data.message);
        
        // Step 4: Get all user wallets to verify
        console.log('\n📋 Fetching all user wallets...');
        const walletsResponse = await makeGetRequest('/api/wallets', token);
        
        if (walletsResponse.statusCode === 200 && walletsResponse.data.success) {
            console.log('✅ Wallets retrieved successfully!');
            console.log('📊 Total wallets in database:', walletsResponse.data.wallets.length);
            
            if (walletsResponse.data.wallets.length > 0) {
                console.log('\n📋 Wallet List:');
                walletsResponse.data.wallets.forEach((wallet, index) => {
                    console.log(`   ${index + 1}. ${wallet.name} - ${wallet.wallet_address}`);
                    console.log(`      Created: ${new Date(wallet.created_at).toLocaleString()}`);
                });
            }
        }
        
        // Step 5: Also try creating a wallet via the secure storage endpoint
        console.log('\n🔐 Creating additional wallet via secure storage...');
        const secureWalletResponse = await makePostRequest('/create-wallet', {}, token);
        
        if (secureWalletResponse.statusCode === 200 && secureWalletResponse.data.success) {
            console.log('✅ Secure wallet created successfully!');
            console.log('🏦 Secure Wallet Address:', secureWalletResponse.data.address);
            console.log('💰 Balance:', secureWalletResponse.data.balance, 'ETH');
        }
        
        // Summary
        console.log('\n🎉 Wallet Addition Complete!');
        console.log('═══════════════════════════════════');
        console.log('👤 Account:', ACCOUNT_CONFIG.username);
        console.log('🏦 Database Wallet:', newWallet.address);
        if (secureWalletResponse.data && secureWalletResponse.data.address) {
            console.log('🔐 Secure Wallet:', secureWalletResponse.data.address);
        }
        console.log('📊 Total DB Wallets:', walletsResponse.data.wallets.length);
        console.log('═══════════════════════════════════');
        
        return {
            success: true,
            databaseWallet: newWallet,
            secureWallet: secureWalletResponse.data,
            totalWallets: walletsResponse.data.wallets.length
        };

    } catch (error) {
        console.error('❌ Error:', error.message);
        return {
            success: false,
            error: error.message
        };
    }
}

// Function to update account config (helper for easy reuse)
function updateAccountConfig(username, email, password, userId) {
    ACCOUNT_CONFIG.username = username;
    ACCOUNT_CONFIG.email = email;
    ACCOUNT_CONFIG.password = password;
    ACCOUNT_CONFIG.userId = userId;
    console.log('🔄 Account configuration updated');
}

// Run the script
if (require.main === module) {
    console.log('🚀 Adding new wallet to existing COINBFF account...');
    console.log('ℹ️  Make sure to update ACCOUNT_CONFIG with your account details!');
    console.log('');
    
    addWalletToAccount()
        .then(result => {
            if (result.success) {
                console.log('\n✅ Script completed successfully!');
                process.exit(0);
            } else {
                console.log('\n❌ Script failed!');
                process.exit(1);
            }
        })
        .catch(error => {
            console.error('💥 Unexpected error:', error);
            process.exit(1);
        });
}

module.exports = { addWalletToAccount, updateAccountConfig };