
import type { Block, Transaction, SignerPublicKey } from 'streembit-bc-types';


// Event payload types - single source of truth
export type SubmitTransactionPayload = {
    requestId: string;
    txJson: string;
};

// Contract service payload types
// A public key is the key object of streembit-bc-types (the scheme and its keys), as the contracts store it and as a
// signature envelope carries it; a signature is the list of the scheme's signatures, in the scheme's order
export type ContractStorageGetPayload = { requestId: string; key: string };
export type ContractCryptoVerifyPayload = { requestId: string; data: string; signature: string[]; publicKey: SignerPublicKey };
export type ContractCryptoHashPayload = { requestId: string; data: string | Buffer };
export type ContractAccountGetBalancePayload = { requestId: string; address: string; asset: string };
export type ContractMathDecimalPayload = { requestId: string; value: string };
export type ContractMathBinaryPayload = { requestId: string; a: string; b: string };
export type ContractEncodingToJsonPayload = { requestId: string; data: any };
export type ContractEncodingEncodeDeterministicPayload = { requestId: string; data: any };
export type ContractEncodingDecodeDeterministicPayload = { requestId: string; data: any };
export type ContractTXValidateSigPayload = { requestId: string; transaction: Transaction };
export type ContractAddressIsBitcoinAddressPayload = { requestId: string; address: string; network: string };
export type ContractAddressOwnsAddressPayload = { requestId: string; address: string; publicKey: SignerPublicKey };
export type ContractRegistryVerifyANSignaturePayload = { requestId: string; transaction: Transaction };
export type ContractRegistryAccountableNodeIdOfAddressPayload = { requestId: string; address: string };
export type ContractRegistryAccountableNodeKeyOfAddressPayload = { requestId: string; nodeId: string; address: string };
export type ContractRegistryActiveValidatorKeysPayload = { requestId: string };
export type ContractRegistryValidatorKeyOfAddressPayload = { requestId: string; validatorId: string; address: string };
export type ContractRegistryIsActiveAccountableNodeKeyPayload = { requestId: string; publicKey: SignerPublicKey };
export type ContractAddressOfPublicKeyPayload = { requestId: string; publicKey: SignerPublicKey };
export type ContractCryptoIsPublicKeyPayload = { requestId: string; publicKey: SignerPublicKey };
export type ContractCryptoPublicKeyStringPayload = { requestId: string; publicKey: SignerPublicKey };
export type ContractCryptoPublicKeyOfStringPayload = { requestId: string; publicKeyString: string };
export type ContractHostCallPayload = { requestId: string; name: string; args: unknown[] };


// Export event names as constants for easy reference
export const EVENTS = {
    // CLI
    TRANSACTION_SUBMIT: 'tx:submit-transaction',
    TRANSACTION_RESPONSE: 'tx:transaction-response',

    // Mempool
    MEMPOOL_TRANSACTION: 'mempool:transaction',

    // Blocks
    BLOCK_FINALIZED: 'block:finalized',

    // Contract Service Events - Requests
    CONTRACT_STORAGE_GET: 'contract:storage.get',
    CONTRACT_CRYPTO_VERIFY: 'contract:crypto.verify',
    CONTRACT_CRYPTO_HASH: 'contract:crypto.hash',
    CONTRACT_ACCOUNT_GETBALANCE: 'contract:account.getBalance',
    CONTRACT_MATH_DECIMAL: 'contract:math.decimal',
    CONTRACT_MATH_ADD: 'contract:math.add',
    CONTRACT_MATH_SUBTRACT: 'contract:math.subtract',
    CONTRACT_MATH_COMPARE: 'contract:math.compare',
    CONTRACT_ENCODING_TOJSON: 'contract:encoding.toJSON',
    CONTRACT_ENCODING_ENCODEDETERMINISTIC: "contract:encoding.encodedeterministic",
    CONTRACT_ENCODING_DECODEDETERMINISTIC: "contract:encoding.decodedeterministic",
    CONTRACT_TRANSACTION_VALIDATESIGNATURES: 'contract:transaction.validateSignatures',
    CONTRACT_MATH_MULTIPLY: 'contract:math.multiply',
    CONTRACT_MATH_DIVIDE: 'contract:math.divide',
    CONTRACT_ADDRESS_ISBITCOINADDRESS: 'contract:address.isBitcoinAddress',
    CONTRACT_ADDRESS_OWNSADDRESS: 'contract:address.ownsAddress',
    CONTRACT_REGISTRY_VERIFYANSIGNATURE: 'contract:registry.verifyANSignature',
    CONTRACT_REGISTRY_ACCOUNTABLENODEIDOFADDRESS: 'contract:registry.accountableNodeIdOfAddress',
    CONTRACT_REGISTRY_ACCOUNTABLENODEKEYOFADDRESS: 'contract:registry.accountableNodeKeyOfAddress',
    CONTRACT_REGISTRY_ACTIVEVALIDATORKEYS: 'contract:registry.activeValidatorKeys',
    CONTRACT_REGISTRY_VALIDATORKEYOFADDRESS: 'contract:registry.validatorKeyOfAddress',
    CONTRACT_REGISTRY_ISACTIVEACCOUNTABLENODEKEY: 'contract:registry.isActiveAccountableNodeKey',
    CONTRACT_ADDRESS_OFPUBLICKEY: 'contract:address.ofPublicKey',
    CONTRACT_CRYPTO_ISPUBLICKEY: 'contract:crypto.isPublicKey',
    CONTRACT_CRYPTO_PUBLICKEYSTRING: 'contract:crypto.publicKeyString',
    CONTRACT_CRYPTO_PUBLICKEYOFSTRING: 'contract:crypto.publicKeyOfString',
    CONTRACT_HOST_CALL: 'contract:host.call',
} as const;




// Events

export interface Events {
    /**
     * Emitted when CLI submits a transaction as JSON string
     * Source: CLI (command line interface)
     * Consumers: TransactionPool
     * Purpose: Submit raw transaction JSON for deserialization and processing
     * Note: CLI should NOT serialize - it sends raw JSON string
     * Note: requestId is required to match response with request in concurrent scenarios
     */
    [EVENTS.TRANSACTION_SUBMIT]: (request: SubmitTransactionPayload) => void;

    /**
     * Response to CLI transaction submission
     * Source: TransactionPool
     * Consumers: CLI
     * Purpose: Notify CLI of submission result (success or validation errors)
     * Note: requestId matches the original request
     */
    [EVENTS.TRANSACTION_RESPONSE]: (response: {
        requestId: string;
        success: boolean;
        txId?: string;
        errors?: string[];
    }) => void;

    /**
     * Emitted when transaction arrives at mempool and is ready for processing
     * Source: Mempool
     * Consumers: Engine (via OnMempoolTransaction)
     * Purpose: Notify engine that transaction is available
     */
    [EVENTS.MEMPOOL_TRANSACTION]: (tx: Transaction) => void;


    // ============================================================================
    // Block Events
    // ============================================================================


    /**
     * Emitted when block is finalized and ready for storage
     * Source: Engine
     * Consumers: BlockStore, State, Mempool, Network
     * Purpose: Notify that block is confirmed and should be stored/applied
     */
    [EVENTS.BLOCK_FINALIZED]: (
        block: Block,
        index: number,
        hash: string,
        txIds: string[]
    ) => void;


    // ============================================================================
    // Contract Service Events
    // The contract engine answers each request on response.<requestId>
    // ============================================================================


    /**
     * Storage get request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Get value from storage
     */
    [EVENTS.CONTRACT_STORAGE_GET]: (request: ContractStorageGetPayload) => void;

    /**
     * Crypto verify request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Verify signature
     */
    [EVENTS.CONTRACT_CRYPTO_VERIFY]: (request: ContractCryptoVerifyPayload) => void;

    /**
     * Crypto hash request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Hash data using blake2b256
     */
    [EVENTS.CONTRACT_CRYPTO_HASH]: (request: ContractCryptoHashPayload) => void;

    /**
     * Account get balance request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Get account balance
     */
    [EVENTS.CONTRACT_ACCOUNT_GETBALANCE]: (request: ContractAccountGetBalancePayload) => void;

    /**
     * Math decimal request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Create decimal value
     */
    [EVENTS.CONTRACT_MATH_DECIMAL]: (request: ContractMathDecimalPayload) => void;

    /**
     * Math add request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Add two decimal values
     */
    [EVENTS.CONTRACT_MATH_ADD]: (request: ContractMathBinaryPayload) => void;

    /**
     * Math subtract request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Subtract two decimal values
     */
    [EVENTS.CONTRACT_MATH_SUBTRACT]: (request: ContractMathBinaryPayload) => void;

    /**
     * Math compare request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Compare two decimal values
     */
    [EVENTS.CONTRACT_MATH_COMPARE]: (request: ContractMathBinaryPayload) => void;

    /**
     * Encoding toJSON request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Encode data to deterministic JSON
     */
    [EVENTS.CONTRACT_ENCODING_TOJSON]: (request: ContractEncodingToJsonPayload) => void;
    [EVENTS.CONTRACT_ENCODING_ENCODEDETERMINISTIC]: (request: ContractEncodingEncodeDeterministicPayload) => void;
    [EVENTS.CONTRACT_ENCODING_DECODEDETERMINISTIC]: (request: ContractEncodingDecodeDeterministicPayload) => void;
    [EVENTS.CONTRACT_MATH_MULTIPLY]: (request: ContractMathBinaryPayload) => void;
    [EVENTS.CONTRACT_MATH_DIVIDE]: (request: ContractMathBinaryPayload) => void;

    /**
     * Transaction validate signatures request
     * Source: Smart contracts
     * Consumers: Consensus layer
     * Purpose: Validate transaction signatures using consensus layer logic
     */
    [EVENTS.CONTRACT_TRANSACTION_VALIDATESIGNATURES]: (request: ContractTXValidateSigPayload) => void;

    /**
     * Bitcoin address format check
     * Source: Smart contracts (external_payment_v1 createOffer)
     * Consumers: Contract engine, answered by the SDK's isBitcoinAddress
     */
    [EVENTS.CONTRACT_ADDRESS_ISBITCOINADDRESS]: (request: ContractAddressIsBitcoinAddressPayload) => void;

    /**
     * SBRIT address ownership check: true when the public key derives to the address
     * Source: Smart contracts (external_payment_v1 accept)
     * Consumers: Contract engine, answered by the SDK's publicKeyOwnsAddress
     */
    [EVENTS.CONTRACT_ADDRESS_OWNSADDRESS]: (request: ContractAddressOwnsAddressPayload) => void;

    /**
     * Accountable Node signature check: one signature, by the Accountable Node key
     * Source: Smart contracts (the sandbox's verifyANSignature)
     * Consumers: Contract engine, answered by the registry's verifyANSignature
     */
    [EVENTS.CONTRACT_REGISTRY_VERIFYANSIGNATURE]: (request: ContractRegistryVerifyANSignaturePayload) => void;

    /**
     * The ID of the ACTIVE Accountable Node with a registered key that owns the address, or null
     * Source: Smart contracts (the sandbox's registry.accountableNodeIdOfAddress)
     * Consumers: Contract engine, answered by the registry's accountableNodeIdOfAddress
     */
    [EVENTS.CONTRACT_REGISTRY_ACCOUNTABLENODEIDOFADDRESS]: (request: ContractRegistryAccountableNodeIdOfAddressPayload) => void;

    /**
     * The registered key of the Accountable Node that owns the address, or null
     * Source: Smart contracts (the sandbox's registry.accountableNodeKeyOfAddress)
     * Consumers: Contract engine, answered by the registry's accountableNodeKeyOfAddress
     */
    [EVENTS.CONTRACT_REGISTRY_ACCOUNTABLENODEKEYOFADDRESS]: (request: ContractRegistryAccountableNodeKeyOfAddressPayload) => void;

    /**
     * The public keys of the ACTIVE validators
     * Source: Smart contracts (the sandbox's registry.activeValidatorKeys)
     * Consumers: Contract engine, answered by the registry's activeValidatorKeys
     */
    [EVENTS.CONTRACT_REGISTRY_ACTIVEVALIDATORKEYS]: (request: ContractRegistryActiveValidatorKeysPayload) => void;

    /**
     * The registered key of the validator that owns the address, or null
     * Source: Smart contracts (the sandbox's registry.validatorKeyOfAddress)
     * Consumers: Contract engine, answered by the registry's validatorKeyOfAddress
     */
    [EVENTS.CONTRACT_REGISTRY_VALIDATORKEYOFADDRESS]: (request: ContractRegistryValidatorKeyOfAddressPayload) => void;

    /**
     * True when the public key is a registered key of an ACTIVE Accountable Node
     * Source: Smart contracts (the sandbox's registry.isActiveAccountableNodeKey)
     * Consumers: Contract engine, answered by the registry's isActiveAccountableNodeKey
     */
    [EVENTS.CONTRACT_REGISTRY_ISACTIVEACCOUNTABLENODEKEY]: (request: ContractRegistryIsActiveAccountableNodeKeyPayload) => void;

    /**
     * The SBRIT address of a public key
     * Source: Smart contracts (the sandbox's address.ofPublicKey)
     * Consumers: Contract engine, answered by the SDK's createUserAddress
     */
    [EVENTS.CONTRACT_ADDRESS_OFPUBLICKEY]: (request: ContractAddressOfPublicKeyPayload) => void;
    [EVENTS.CONTRACT_CRYPTO_ISPUBLICKEY]: (request: ContractCryptoIsPublicKeyPayload) => void;
    [EVENTS.CONTRACT_CRYPTO_PUBLICKEYSTRING]: (request: ContractCryptoPublicKeyStringPayload) => void;
    /**
     * The public key of its public key string; a string that is cut off, changed or not a public key string fails
     * Source: Smart contracts (the sandbox's crypto.publicKeyOfString)
     * Consumers: Contract engine, answered by the SDK's decodePublicKey
     */
    [EVENTS.CONTRACT_CRYPTO_PUBLICKEYOFSTRING]: (request: ContractCryptoPublicKeyOfStringPayload) => void;
    /**
     * A call of a host function by its name, <module>.<function>, with its arguments in their order
     * Source: Smart contracts (the sandbox's call)
     * Consumers: Contract engine, which calls the named function of the named module; an unknown name fails
     */
    [EVENTS.CONTRACT_HOST_CALL]: (request: ContractHostCallPayload) => void;

}


// Request/Reply events
export const REQUESTS = {
    VALIDATE_SET: "set:validate"
} as const;



// Combine all event interfaces
type BlockchainEvents = Events;

// Export event types for modules to use
export type { BlockchainEvents };

