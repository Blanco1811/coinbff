const https = require('https');

// Configuration
const BASE_URL = 'https://wallet.coinbff.com';

// User data for registration
const userData = {
    username: 'testuser' + Date.now(), // Adding timestamp to make it unique
    email: `test${Date.now()}@example.com`,
    password: 'SecurePassword123!'
};

// Function to make HTTP POST request
function makePostRequest(endpoint, data) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        
        const options = {
            hostname: 'wallet.coinbff.com',
            port: 443,
            path: endpoint,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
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

// Main function to create account and wallet
async function createAccountAndWallet() {
    try {
        console.log('🚀 Creating new COINBFF account...');
        console.log('📧 Email:', userData.email);
        console.log('👤 Username:', userData.username);
        
        // Step 1: Register new user
        const registerResponse = await makePostRequest('/auth/register', userData);
        
        if (registerResponse.statusCode !== 200 || !registerResponse.data.success) {
            throw new Error(`Registration failed: ${registerResponse.data.message || 'Unknown error'}`);
        }

        console.log('✅ Account created successfully!');
        console.log('🔑 User ID:', registerResponse.data.user.id);
        console.log('🎫 JWT Token received');
        
        const token = registerResponse.data.token;
        
        // Step 2: Create a new wallet
        console.log('\n💼 Creating new wallet...');
        
        const walletResponse = await makePostRequest('/create-wallet', {});
        walletResponse.headers = { 'Authorization': `Bearer ${token}` };
        
        // Since we need to make a proper authenticated request for wallet creation
        const walletOptions = {
            hostname: 'wallet.coinbff.com',
            port: 443,
            path: '/create-wallet',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        };

        const walletResult = await new Promise((resolve, reject) => {
            const req = https.request(walletOptions, (res) => {
                let responseData = '';
                res.on('data', (chunk) => {
                    responseData += chunk;
                });
                res.on('end', () => {
                    try {
                        resolve({
                            statusCode: res.statusCode,
                            data: JSON.parse(responseData)
                        });
                    } catch (error) {
                        reject(new Error('Invalid JSON response: ' + responseData));
                    }
                });
            });
            req.on('error', reject);
            req.end();
        });

        if (walletResult.statusCode !== 200 || !walletResult.data.success) {
            throw new Error(`Wallet creation failed: ${walletResult.data.message || 'Unknown error'}`);
        }

        console.log('✅ Wallet created successfully!');
        console.log('🏦 Wallet Address:', walletResult.data.address);
        console.log('💰 Initial Balance:', walletResult.data.balance, 'ETH');
        
        // Step 3: Get all user wallets to verify
        console.log('\n📋 Fetching user wallets...');
        
        const walletsResponse = await makeGetRequest('/api/wallets', token);
        
        if (walletsResponse.statusCode === 200 && walletsResponse.data.success) {
            console.log('✅ Wallets retrieved successfully!');
            console.log('📊 Total wallets:', walletsResponse.data.wallets.length);
            walletsResponse.data.wallets.forEach((wallet, index) => {
                console.log(`   ${index + 1}. ${wallet.name || 'Unnamed Wallet'} - ${wallet.wallet_address}`);
            });
        }

        // Summary
        console.log('\n🎉 Account Setup Complete!');
        console.log('═══════════════════════════════════');
        console.log('👤 Username:', userData.username);
        console.log('📧 Email:', userData.email); 
        console.log('🆔 User ID:', registerResponse.data.user.id);
        console.log('🏦 Wallet Address:', walletResult.data.address);
        console.log('🔑 JWT Token:', token.substring(0, 20) + '...');
        console.log('═══════════════════════════════════');
        
        return {
            success: true,
            user: registerResponse.data.user,
            wallet: walletResult.data,
            token: token
        };

    } catch (error) {
        console.error('❌ Error:', error.message);
        return {
            success: false,
            error: error.message
        };
    }
}

// Run the script
if (require.main === module) {
    createAccountAndWallet()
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

module.exports = { createAccountAndWallet };