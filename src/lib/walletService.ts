import https from 'https';

const WALLET_BASE_URL = 'wallet.coinbff.com';
const WALLET_PORT = 443;

interface WalletApiResponse<T = any> {
  statusCode: number;
  data: T;
}

interface WalletRegisterData {
  username: string;
  email: string;
  password: string;
}

interface WalletRegisterResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
}

interface WalletCreateResponse {
  success: boolean;
  message: string;
  address: string;
  balance: string;
}

interface WalletLoginData {
  identifier: string;
  password: string;
}

interface WalletLoginResponse {
  success: boolean;
  message?: string;
  token: string;
  user: {
    id: number;
    username?: string;
    email?: string;
  };
}

function makeHttpsRequest(endpoint: string, method: 'GET' | 'POST', data?: any, token?: string): Promise<WalletApiResponse> {
  return new Promise((resolve, reject) => {
    const postData = data ? JSON.stringify(data) : '';
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    
    if (postData) {
      headers['Content-Length'] = Buffer.byteLength(postData).toString();
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const options = {
      hostname: WALLET_BASE_URL,
      port: WALLET_PORT,
      path: endpoint,
      method: method,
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
            statusCode: res.statusCode || 0,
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

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

export async function createWalletAccount(userData: { firstName: string; lastName: string; email: string; password: string }): Promise<{ success: boolean; walletAddress?: string; walletUsername?: string; error?: string }> {
  try {
    const username = `${userData.firstName.toLowerCase()}${userData.lastName.toLowerCase()}${Date.now()}`;

    const walletRegisterData: WalletRegisterData = {
      username,
      email: userData.email,
      password: userData.password
    };

    const registerResponse = await makeHttpsRequest('/auth/register', 'POST', walletRegisterData);

    // If registration fails because user already exists, try to login instead
    if (registerResponse.statusCode !== 200 || !registerResponse.data.success) {
      console.log('Wallet registration failed, attempting login:', registerResponse.data.message);

      // Try to login with existing credentials
      const loginData: WalletLoginData = {
        identifier: userData.email,
        password: userData.password
      };

      const loginResponse = await makeHttpsRequest('/auth/login', 'POST', loginData);

      if (loginResponse.statusCode === 200 && loginResponse.data.success) {
        const token = loginResponse.data.token;
        const existingUsername = loginResponse.data.user.username || username;

        // Try to create a new wallet for this existing user
        const walletResponse = await makeHttpsRequest('/create-wallet', 'POST', {}, token);

        if (walletResponse.statusCode === 200 && walletResponse.data.success) {
          return {
            success: true,
            walletAddress: walletResponse.data.address,
            walletUsername: existingUsername
          };
        }
      } else {
        // Login failed, likely due to password mismatch. Try to sync password.
        console.log('Login failed, attempting to sync password for:', userData.email);

        try {
          const syncResponse = await makeHttpsRequest('/auth/sync-password', 'POST', {
            email: userData.email,
            password: userData.password
          });

          if (syncResponse.statusCode === 200 && syncResponse.data.success) {
            console.log('Password synced successfully, retrying login');

            // Retry login with synced password
            const retryLoginResponse = await makeHttpsRequest('/auth/login', 'POST', loginData);

            if (retryLoginResponse.statusCode === 200 && retryLoginResponse.data.success) {
              const token = retryLoginResponse.data.token;
              const existingUsername = retryLoginResponse.data.user.username || username;

              // Try to create wallet
              const walletResponse = await makeHttpsRequest('/create-wallet', 'POST', {}, token);

              if (walletResponse.statusCode === 200 && walletResponse.data.success) {
                return {
                  success: true,
                  walletAddress: walletResponse.data.address,
                  walletUsername: existingUsername
                };
              }
            }
          }
        } catch (syncError) {
          console.error('Password sync error:', syncError);
        }
      }

      // If both registration and login failed, return error
      return {
        success: false,
        error: `Wallet registration failed: ${registerResponse.data.message || 'Unknown error'}`
      };
    }

    const token = registerResponse.data.token;

    const walletResponse = await makeHttpsRequest('/create-wallet', 'POST', {}, token);

    if (walletResponse.statusCode !== 200 || !walletResponse.data.success) {
      return {
        success: false,
        error: `Wallet creation failed: ${walletResponse.data.message || 'Unknown error'}`
      };
    }

    // Save the wallet to the database (required for wallet.coinbff.com)
    try {
      const saveWalletResponse = await makeHttpsRequest('/api/wallets', 'POST', {
        name: `Main Wallet ${Date.now()}`,
        wallet_address: walletResponse.data.address,
        private_key: 'stored_securely_externally' // Placeholder - actual private key handled by wallet service
      }, token);

      if (saveWalletResponse.statusCode !== 200 || !saveWalletResponse.data.success) {
        console.warn('Failed to save main wallet to database:', saveWalletResponse.data?.message);
        // Still return success since wallet was created, just not saved to DB
      }
    } catch (saveError) {
      console.warn('Error saving main wallet to database:', saveError);
      // Continue - wallet was still created successfully
    }

    return {
      success: true,
      walletAddress: walletResponse.data.address,
      walletUsername: username
    };

  } catch (error) {
    console.error('Wallet account creation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function getOrCreateWalletForUser(userData: { firstName: string; lastName: string; email: string; password: string }): Promise<{ success: boolean; walletAddress?: string; walletUsername?: string; error?: string }> {
  try {
    // Try to login using email first
    const loginData: WalletLoginData = {
      identifier: userData.email,
      password: userData.password
    };

    const loginResponse = await makeHttpsRequest('/auth/login', 'POST', loginData);

    if (loginResponse.statusCode === 200 && loginResponse.data.success) {
      const token = loginResponse.data.token;
      const existingUsername = loginResponse.data.user.username;

      const walletResponse = await makeHttpsRequest('/create-wallet', 'POST', {}, token);

      if (walletResponse.statusCode === 200 && walletResponse.data.success) {
        return {
          success: true,
          walletAddress: walletResponse.data.address,
          walletUsername: existingUsername
        };
      }
    }

    // If login failed, try creating a new wallet account
    return await createWalletAccount(userData);

  } catch (error) {
    console.error('Get or create wallet error:', error);
    return await createWalletAccount(userData);
  }
}

export async function createNewWalletForCampaign(userData: { firstName: string; lastName: string; email: string; password: string; walletUsername?: string }): Promise<{ success: boolean; walletAddress?: string; error?: string }> {
  try {
    // Try to login to existing wallet account using email (simpler and more reliable)
    const loginData: WalletLoginData = {
      identifier: userData.email, 
      password: userData.password
    };

    const loginResponse = await makeHttpsRequest('/auth/login', 'POST', loginData);
    
    if (loginResponse.statusCode !== 200 || !loginResponse.data.success) {
      return {
        success: false,
        error: `Cannot create new wallet: Login failed ${loginResponse.data.message || 'Unknown error'}`
      };
    }

    const token = loginResponse.data.token;
    
    // Create a NEW wallet for this campaign (each campaign gets its own wallet)
    const walletResponse = await makeHttpsRequest('/create-wallet', 'POST', {}, token);
    
    if (walletResponse.statusCode !== 200 || !walletResponse.data.success) {
      return {
        success: false,
        error: `New wallet creation failed: ${walletResponse.data.message || 'Unknown error'}`
      };
    }

    // Save the wallet to the database (required for wallet.coinbff.com)
    try {
      const saveWalletResponse = await makeHttpsRequest('/api/wallets', 'POST', {
        name: `Campaign Wallet ${Date.now()}`,
        wallet_address: walletResponse.data.address,
        private_key: 'stored_securely_externally' // Placeholder - actual private key handled by wallet service
      }, token);

      if (saveWalletResponse.statusCode !== 200 || !saveWalletResponse.data.success) {
        console.warn('Failed to save wallet to database:', saveWalletResponse.data?.message);
        // Still return success since wallet was created, just not saved to DB
      }
    } catch (saveError) {
      console.warn('Error saving wallet to database:', saveError);
      // Continue - wallet was still created successfully
    }

    return {
      success: true,
      walletAddress: walletResponse.data.address
    };

  } catch (error) {
    console.error('Create new wallet for campaign error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}