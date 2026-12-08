import { describe, it } from 'node:test';
import assert from 'node:assert';
import { EVENTS, REQUESTS } from '../src/index';

describe('EVENTS Constants', () => {
    it('should export EVENTS object', () => {
        assert.ok(EVENTS, 'EVENTS object should be exported');
        assert.strictEqual(typeof EVENTS, 'object', 'EVENTS should be an object');
    });

    it('should contain CLI event constants', () => {
        assert.strictEqual(EVENTS.TRANSACTION_SUBMIT, 'tx:submit-transaction');
        assert.strictEqual(EVENTS.TRANSACTION_RESPONSE, 'tx:transaction-response');
    });

    it('should contain mempool event constants', () => {
        assert.strictEqual(EVENTS.MEMPOOL_TRANSACTION, 'mempool:transaction');
    });

    it('should contain block event constants', () => {
        assert.strictEqual(EVENTS.BLOCK_FINALIZED, 'block:finalized');
    });

    it('should contain contract service event constants', () => {
        assert.strictEqual(EVENTS.CONTRACT_STORAGE_GET, 'contract:storage.get');
        assert.strictEqual(EVENTS.CONTRACT_CRYPTO_VERIFY, 'contract:crypto.verify');
        assert.strictEqual(EVENTS.CONTRACT_CRYPTO_HASH, 'contract:crypto.hash');
        assert.strictEqual(EVENTS.CONTRACT_ACCOUNT_GETBALANCE, 'contract:account.getBalance');
        assert.strictEqual(EVENTS.CONTRACT_ADDRESS_OWNSADDRESS, 'contract:address.ownsAddress');
        assert.strictEqual(EVENTS.CONTRACT_ADDRESS_OFPUBLICKEY, 'contract:address.ofPublicKey');
        assert.strictEqual(EVENTS.CONTRACT_CRYPTO_ISPUBLICKEY, 'contract:crypto.isPublicKey');
        assert.strictEqual(EVENTS.CONTRACT_CRYPTO_PUBLICKEYSTRING, 'contract:crypto.publicKeyString');
        assert.strictEqual(EVENTS.CONTRACT_CRYPTO_PUBLICKEYOFSTRING, 'contract:crypto.publicKeyOfString');
        assert.strictEqual(EVENTS.CONTRACT_HOST_CALL, 'contract:host.call');
        assert.strictEqual(EVENTS.CONTRACT_REGISTRY_ISACTIVEACCOUNTABLENODEKEY, 'contract:registry.isActiveAccountableNodeKey');
    });

    it('should contain the events the node uses and no others', () => {
        assert.strictEqual(Object.keys(EVENTS).length, 31);
        assert.deepStrictEqual(Object.keys(EVENTS).filter(name => !name.startsWith('CONTRACT_')), ['TRANSACTION_SUBMIT', 'TRANSACTION_RESPONSE', 'MEMPOOL_TRANSACTION', 'BLOCK_FINALIZED']);
    });

    it('should contain the set validation request only', () => {
        assert.deepStrictEqual(REQUESTS, { VALIDATE_SET: 'set:validate' });
    });

    it('should have string values for all constants', () => {
        const eventValues = Object.values(EVENTS);

        assert.ok(eventValues.length > 0, 'EVENTS should have at least one constant');

        eventValues.forEach((value) => {
            assert.strictEqual(typeof value, 'string', `Event value should be a string: ${value}`);
            assert.ok(value.length > 0, `Event value should not be empty: ${value}`);
        });
    });

    it('should have unique event names', () => {
        const eventValues = Object.values(EVENTS);
        const uniqueValues = new Set(eventValues);

        assert.strictEqual(
            eventValues.length,
            uniqueValues.size,
            'All event names should be unique'
        );
    });

    it('should follow naming convention (category:action)', () => {
        const eventValues = Object.values(EVENTS);

        eventValues.forEach((value) => {
            assert.ok(
                value.includes(':'),
                `Event name should follow category:action convention: ${value}`
            );
        });
    });
});
