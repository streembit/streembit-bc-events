
'use strict';

import { BlockchainEvents, REQUESTS } from './events';
import { EventEmitter } from 'events';
import type { Transaction, SetAttestation } from 'streembit-bc-types';

const singleton = Symbol('singleton');
const singletonEnforcer = Symbol('singletonEnforcer');

class EventHandler extends EventEmitter {
    private static [singleton]: EventHandler;

    constructor(enforcer: symbol) {
        if (enforcer !== singletonEnforcer) {
            throw new Error("Cannot construct singleton");
        }

        // call the events constructor
        super();
    }

    // Type-safe emit
    override emit<K extends keyof BlockchainEvents>(
        event: K,
        ...args: Parameters<BlockchainEvents[K]>
    ): boolean {
        return super.emit(event, ...args);
    }

    // Type-safe on
    override on<K extends keyof BlockchainEvents>(
        event: K,
        listener: BlockchainEvents[K]
    ): this {
        return super.on(event, listener);
    }

    // Type-safe once
    override once<K extends keyof BlockchainEvents>(
        event: K,
        listener: BlockchainEvents[K]
    ): this {
        return super.once(event, listener);
    }

    // Type-safe off
    override off<K extends keyof BlockchainEvents>(
        event: K,
        listener: BlockchainEvents[K]
    ): this {
        return super.off(event, listener);
    }

    static get instance(): EventHandler {
        if (!this[singleton]) {
            this[singleton] = new EventHandler(singletonEnforcer);
        }
        return this[singleton];
    }
}

// Export the singleton instance
export default EventHandler.instance;

// Also export types for consumers
export { EVENTS } from './events';
export type {
    BlockchainEvents,
    SubmitTransactionPayload,
    ContractStorageGetPayload,
    ContractCryptoVerifyPayload,
    ContractCryptoHashPayload,
    ContractAccountGetBalancePayload,
    ContractMathDecimalPayload,
    ContractMathBinaryPayload,
    ContractEncodingToJsonPayload,
    ContractEncodingDecodeDeterministicPayload,
    ContractEncodingEncodeDeterministicPayload,
    ContractTXValidateSigPayload,
    ContractAddressIsBitcoinAddressPayload,
    ContractAddressOwnsAddressPayload,
    ContractRegistryVerifyANSignaturePayload,
    ContractRegistryAccountableNodeIdOfAddressPayload,
    ContractRegistryAccountableNodeKeyOfAddressPayload,
    ContractRegistryActiveValidatorKeysPayload,
    ContractRegistryValidatorKeyOfAddressPayload,
    ContractRegistryIsActiveAccountableNodeKeyPayload,
    ContractAddressOfPublicKeyPayload,
    ContractCryptoIsPublicKeyPayload,
    ContractCryptoPublicKeyStringPayload,
    ContractCryptoPublicKeyOfStringPayload,
    ContractHostCallPayload
} from './events';

export const REQUEST_ERROR_REASON = {
    VALIDATION: 'validation',
    SYSTEM: 'system',
} as const;

export type RequestErrorReason = (typeof REQUEST_ERROR_REASON)[keyof typeof REQUEST_ERROR_REASON];

export interface RequestFailure {
    success: false;
    reason: RequestErrorReason;
    error: string ;
}

export type SetReplyPayload =
    // reasons: the validator's reason per transaction it found invalid, by txid; unsigned, for the creator's mismatch alarm only
    | { success: true; attestation: SetAttestation; reasons?: Record<string, string> }
    | RequestFailure;

/**
 * Per-request typed request/response payloads:
 *   Requests[K]["req"] -> request payload type
 *   Requests[K]["res"] -> response payload type
 */
export interface Requests {
    [REQUESTS.VALIDATE_SET]: {
        req: { 
            setNumber: number; 
            parentHash: string; 
            transactions: Transaction[]; 
            creatorId: string; 
            validatorId: string };
        res: SetReplyPayload;
    };
}


export type RequestPayloads = { [K in keyof Requests]: Requests[K]["req"] };
export type ReplyPayloads = { [K in keyof Requests]: Requests[K]["res"] };

export { REQUESTS } from './events';


