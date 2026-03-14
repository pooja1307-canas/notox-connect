// Encryption key management
class EncryptionService {
  private static instance: EncryptionService;
  private keyPairs: Map<string, CryptoKeyPair> = new Map();
  private symmetricKeys: Map<string, string> = new Map();

  static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  // Generate RSA key pair for asymmetric encryption
  async generateKeyPair(userId: string): Promise<CryptoKeyPair> {
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: 'RSA-OAEP',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['encrypt', 'decrypt']
    );

    this.keyPairs.set(userId, keyPair);
    return keyPair;
  }

  // Export public key for sharing
  async exportPublicKey(keyPair: CryptoKeyPair): Promise<string> {
    const exported = await window.crypto.subtle.exportKey('spki', keyPair.publicKey);
    return btoa(String.fromCharCode(...new Uint8Array(exported)));
  }

  // Import public key from another user
  async importPublicKey(publicKeyString: string): Promise<CryptoKey> {
    const binaryString = atob(publicKeyString);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    return await window.crypto.subtle.importKey(
      'spki',
      bytes.buffer,
      {
        name: 'RSA-OAEP',
        hash: 'SHA-256',
      },
      false,
      ['encrypt']
    );
  }

  // Encrypt message with recipient's public key
  async encryptMessage(message: string, recipientPublicKey: CryptoKey): Promise<ArrayBuffer> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    
    return await window.crypto.subtle.encrypt(
      {
        name: 'RSA-OAEP',
      },
      recipientPublicKey,
      data
    );
  }

  // Decrypt message with private key
  async decryptMessage(encryptedData: ArrayBuffer, keyPair: CryptoKeyPair): Promise<string> {
    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: 'RSA-OAEP',
      },
      keyPair.privateKey,
      encryptedData
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  }

  // Generate symmetric key for group chats
  async generateSymmetricKey(): Promise<string> {
    const key = await window.crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256,
      },
      true,
      ['encrypt', 'decrypt']
    );

    const exported = await window.crypto.subtle.exportKey('raw', key);
    return btoa(String.fromCharCode(...new Uint8Array(exported)));
  }

  // Encrypt with symmetric key
  async encryptSymmetric(message: string, symmetricKey: string): Promise<string> {
    const key = await this.importSymmetricKey(symmetricKey);
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      data
    );

    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encrypted.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encrypted), iv.length);

    return btoa(String.fromCharCode(...combined));
  }

  // Decrypt with symmetric key
  async decryptSymmetric(encryptedMessage: string, symmetricKey: string): Promise<string> {
    const key = await this.importSymmetricKey(symmetricKey);
    const combined = new Uint8Array(
      atob(encryptedMessage).split('').map(char => char.charCodeAt(0))
    );

    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);

    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      encrypted
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  }

  private importSymmetricKey(keyString: string): Promise<CryptoKey> {
    const binaryString = atob(keyString);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    return window.crypto.subtle.importKey(
      'raw',
      bytes.buffer,
      {
        name: 'AES-GCM',
      },
      false,
      ['encrypt', 'decrypt']
    );
  }

  // Generate message signature for authenticity
  async signMessage(message: string, keyPair: CryptoKeyPair): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);

    const signature = await window.crypto.subtle.sign(
      {
        name: 'RSASSA-PKCS1-v1_5',
        hash: 'SHA-256',
      },
      keyPair.privateKey,
      data
    );

    return btoa(String.fromCharCode(...new Uint8Array(signature)));
  }

  // Get user's key pair
  getKeyPair(userId: string): CryptoKeyPair | null {
    return this.keyPairs.get(userId) || null;
  }

  // Verify message signature
  async verifySignature(message: string, signature: string, publicKey: CryptoKey): Promise<boolean> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const signatureBytes = new Uint8Array(
      atob(signature).split('').map(char => char.charCodeAt(0))
    );

    return await window.crypto.subtle.verify(
      {
        name: 'RSASSA-PKCS1-v1_5',
        hash: 'SHA-256',
      },
      publicKey,
      signatureBytes,
      data
    );
  }
}

export default EncryptionService;
