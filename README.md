# streembit-bc-events

## What this package is for

Streembit is a blockchain with the native asset SBRIT. The Streembit node is built from separate parts: the transaction API, the mempool, the consensus engine and the smart contract engine. These parts communicate through one shared event bus inside the node process. This package is that event bus, together with the name of every event and the TypeScript type of the data each event carries.

It serves two purposes. Inside the node, a part announces what happened (a transaction arrived, a block was finalized) and the other parts react, without depending on each other's code. For smart contracts, it is the only way to reach the node: a contract asks for a service such as reading storage, verifying a signature or decimal arithmetic by emitting a request event, and receives the result on the response event of that request. The events defined here are therefore the interface between a contract and the node.

You need this package if you work on the Streembit node or write a Streembit smart contract. Wallets and applications that only send transactions or read the chain use `streembit-bc-sdk` instead. The bus works within one process; it does not send events across the network.

## Features

- **Type Safety**: Full TypeScript support with strict type checking for all events
- **Singleton Pattern**: Single instance across your entire application
- **Event Constants**: Predefined event names prevent typos and enable IDE autocomplete
- **The node's events**: the transaction, block and set-validation events of the node and the service requests of the smart contracts
- **Standard API**: Built on Node.js EventEmitter with familiar `.on()`, `.emit()`, `.once()`, and `.off()` methods
- **Zero Configuration**: Works out of the box with no setup required

## Installation

```bash
npm install streembit-bc-events
```

**Note**: This package uses `streembit-bc-types` for type definitions like `Block`, `Transaction` and `SignerPublicKey`. It is a peer dependency (`^1.0.6`): the package uses the `streembit-bc-types` version your project installs, so list `streembit-bc-types` in your project.

## Quick Start

Here's a complete example of how to use this package in a TypeScript project:

```typescript
// 1. Import the event bus and event constants
import eventBus, { EVENTS } from 'streembit-bc-events';

// 2. Import types from streembit-bc-types (installed separately)
import type { Block, Transaction } from 'streembit-bc-types';

// 3. Listen for events
eventBus.on(EVENTS.BLOCK_FINALIZED, (block: Block, index: number, hash: string, txIds: string[]) => {
  console.log(`Block ${index} finalized with hash ${hash}`);
  console.log(`Contains ${txIds.length} transactions`);
});

// 4. Emit events
const myBlock: Block = { /* your block data */ };
eventBus.emit(EVENTS.BLOCK_FINALIZED, myBlock, 100, '0xabc123...', ['tx1', 'tx2']);
```

## Usage

### Importing the Event Bus

The event bus is a singleton instance that is automatically initialized on first import. You can import it anywhere in your application and always receive the same instance.

```typescript
import eventBus, { EVENTS } from 'streembit-bc-events';
```

If you need type definitions for event payloads or blockchain entities, import them from `streembit-bc-types`:

```typescript
import type { Block, Transaction, SignerPublicKey } from 'streembit-bc-types';
```

### Basic Event Emitting and Listening

#### Emitting Events

Use the `emit()` method to publish events. TypeScript will enforce the correct parameter types for each event.

```typescript
import eventBus, { EVENTS } from 'streembit-bc-events';
import type { Block } from 'streembit-bc-types';

// Emit a block finalized event
const block: Block = { /* your block data */ };
const index = 100;
const hash = '0xabc123...';
const txIds = ['tx1', 'tx2', 'tx3'];

eventBus.emit(EVENTS.BLOCK_FINALIZED, block, index, hash, txIds);
```

#### Listening to Events

Use the `on()` method to subscribe to events. The listener callback will be invoked every time the event is emitted.

```typescript
import eventBus, { EVENTS } from 'streembit-bc-events';
import type { Block } from 'streembit-bc-types';

// Listen for block finalization
eventBus.on(EVENTS.BLOCK_FINALIZED, (block: Block, index: number, hash: string, txIds: string[]) => {
  console.log(`Block finalized at index ${index}`);
  console.log(`Block hash: ${hash}`);
  console.log(`Transactions: ${txIds.join(', ')}`);
});
```

TypeScript automatically infers the correct types for all parameters based on the event constant.

### Advanced Usage

#### One-Time Listeners

Use `once()` to listen for an event only once. The listener is automatically removed after the first invocation.

```typescript
eventBus.once(EVENTS.TRANSACTION_RESPONSE, (response) => {
  console.log('First transaction response - this will only fire once', response.requestId);
});
```

#### Removing Listeners

Use `off()` to remove a specific listener.

```typescript
import type { Transaction } from 'streembit-bc-types';

const handleTransaction = (tx: Transaction) => {
  console.log('Transaction received:', tx);
};

// Add listener
eventBus.on(EVENTS.MEMPOOL_TRANSACTION, handleTransaction);

// Later, remove the listener
eventBus.off(EVENTS.MEMPOOL_TRANSACTION, handleTransaction);
```

#### Multiple Listeners

You can register multiple listeners for the same event. They will all be invoked in the order they were registered.

```typescript
import type { Block } from 'streembit-bc-types';

eventBus.on(EVENTS.BLOCK_FINALIZED, (block: Block, index: number, hash: string, txIds: string[]) => {
  console.log('Listener 1: Block finalized');
});

eventBus.on(EVENTS.BLOCK_FINALIZED, (block: Block, index: number, hash: string, txIds: string[]) => {
  console.log('Listener 2: Block finalized');
});
```

### Event Categories

The package holds the events the node uses, in three groups.

#### Transaction and block events

| Event | Carries | Purpose |
|---|---|---|
| `TRANSACTION_SUBMIT` | `{ requestId, txJson }` | A transaction is submitted as a JSON string |
| `TRANSACTION_RESPONSE` | `{ requestId, success, txId?, errors? }` | The result of that submission, with the same `requestId` |
| `MEMPOOL_TRANSACTION` | `Transaction` | A transaction is in the pool and ready for processing |
| `BLOCK_FINALIZED` | `Block`, index, hash, transaction ids | A block is final and written |

```typescript
import eventBus, { EVENTS } from 'streembit-bc-events';
import { randomUUID } from 'crypto';

// Submit a transaction and wait for the response
const requestId = randomUUID();

eventBus.on(EVENTS.TRANSACTION_RESPONSE, (response) => {
  if (response.requestId === requestId) {
    if (response.success) {
      console.log('Transaction submitted:', response.txId);
    } else {
      console.error('Transaction failed:', response.errors);
    }
  }
});

eventBus.emit(EVENTS.TRANSACTION_SUBMIT, {
  requestId,
  txJson: JSON.stringify(transaction)
});
```

#### Smart contract service events

A contract reaches the node only through these requests. Each request carries a `requestId`; the node answers it on the event `response.<requestId>` with `{ success: true, data }` or `{ success: false, error }`.

| Group | Events |
|---|---|
| Storage and accounts | `CONTRACT_STORAGE_GET`, `CONTRACT_ACCOUNT_GETBALANCE` |
| Signatures and hashing | `CONTRACT_CRYPTO_VERIFY`, `CONTRACT_CRYPTO_HASH`, `CONTRACT_TRANSACTION_VALIDATESIGNATURES` |
| Decimal arithmetic | `CONTRACT_MATH_DECIMAL`, `CONTRACT_MATH_ADD`, `CONTRACT_MATH_SUBTRACT`, `CONTRACT_MATH_MULTIPLY`, `CONTRACT_MATH_DIVIDE`, `CONTRACT_MATH_COMPARE` |
| Encoding | `CONTRACT_ENCODING_TOJSON`, `CONTRACT_ENCODING_ENCODEDETERMINISTIC`, `CONTRACT_ENCODING_DECODEDETERMINISTIC` |
| Addresses | `CONTRACT_ADDRESS_ISBITCOINADDRESS`, `CONTRACT_ADDRESS_OWNSADDRESS`, `CONTRACT_ADDRESS_OFPUBLICKEY` |
| Registry | `CONTRACT_REGISTRY_VERIFYANSIGNATURE`, `CONTRACT_REGISTRY_ACCOUNTABLENODEIDOFADDRESS`, `CONTRACT_REGISTRY_ACCOUNTABLENODEKEYOFADDRESS`, `CONTRACT_REGISTRY_ACTIVEVALIDATORKEYS`, `CONTRACT_REGISTRY_VALIDATORKEYOFADDRESS`, `CONTRACT_REGISTRY_ISACTIVEACCOUNTABLENODEKEY` |

**Public keys and signatures.** Streembit signs with one scheme, `secp256k1+ml-dsa-65`: an ECDSA secp256k1 signature and an ML-DSA-65 signature, and both must verify. In these payloads a public key is the key object of `streembit-bc-types`, `SignerPublicKey` (`{ publickey: [secp256k1 key, ML-DSA-65 key], scheme }`), and a signature is the list of the two signatures in the same order.

```typescript
import type { SignerPublicKey } from 'streembit-bc-types';

const publicKey: SignerPublicKey = {
  publickey: ['03...66 hex characters', '...2,604 Base64 characters'],
  scheme: 'secp256k1+ml-dsa-65'
};

// Verify a signature
eventBus.emit(EVENTS.CONTRACT_CRYPTO_VERIFY, {
  requestId,
  data: 'hex of the signed bytes',
  signature: ['ECDSA signature, DER in hex', 'ML-DSA-65 signature in Base64'],
  publicKey
});

// Is this the public key of the address?
eventBus.emit(EVENTS.CONTRACT_ADDRESS_OWNSADDRESS, { requestId, address: 'SB...', publicKey });
```

### Request/Response Pattern with Request IDs

A contract request and its answer are two events. Several requests can be in flight at the same time, so each request carries a unique `requestId` and its answer arrives on an event named after it, `response.<requestId>`. The transaction submission works the same way with a field: `TRANSACTION_RESPONSE` repeats the `requestId` of `TRANSACTION_SUBMIT`.

#### Complete Request/Response Example

```typescript
import eventBus, { EVENTS } from 'streembit-bc-events';
import { randomUUID } from 'crypto';

// Component A: a smart contract asks for a storage value
function requestStorage(key: string, timeoutMs = 5000): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const requestId = randomUUID();
    const responseEvent = `response.${requestId}`;

    const handleResponse = (response: { success: boolean; data?: string | null; error?: string }) => {
      clearTimeout(timeout);
      if (response.success) {
        resolve(response.data ?? null);
      } else {
        reject(new Error(response.error ?? 'storage.get failed'));
      }
    };

    const timeout = setTimeout(() => {
      (eventBus.off as any)(responseEvent, handleResponse);
      reject(new Error(`Storage request ${requestId} timed out`));
    }, timeoutMs);

    // Set up the response listener BEFORE making the request
    (eventBus.once as any)(responseEvent, handleResponse);
    eventBus.emit(EVENTS.CONTRACT_STORAGE_GET, { requestId, key });
  });
}

// Component B: the node answers the request
eventBus.on(EVENTS.CONTRACT_STORAGE_GET, (request) => {
  try {
    const value = storageLayer.get(request.key);
    (eventBus.emit as any)(`response.${request.requestId}`, { success: true, data: value });
  } catch (error) {
    (eventBus.emit as any)(`response.${request.requestId}`, { success: false, error: String(error) });
  }
});
```

The response event name is built at run time, so it is not one of the typed event names; that is why the example casts the bus for it.

### Best Practices

#### 1. Use Event Constants
Always use the `EVENTS` constants instead of string literals to prevent typos and enable IDE autocomplete.

```typescript
import type { Block } from 'streembit-bc-types';

// Good - Type safe, autocomplete works
const block: Block = { /* your block data */ };
eventBus.emit(EVENTS.BLOCK_FINALIZED, block, 100, '0xabc...', ['tx1']);

// Bad - Prone to typos
eventBus.emit('block:finalized', block, 100, '0xabc...', ['tx1']);
```

#### 2. Clean Up Listeners
Remove event listeners when they're no longer needed to prevent memory leaks, especially in long-running applications.

```typescript
import type { Block } from 'streembit-bc-types';

class MyService {
  private handleBlock = (block: Block, index: number, hash: string, txIds: string[]) => {
    // Handle block
  };

  start() {
    eventBus.on(EVENTS.BLOCK_FINALIZED, this.handleBlock);
  }

  stop() {
    eventBus.off(EVENTS.BLOCK_FINALIZED, this.handleBlock);
  }
}
```

#### 3. Handle Errors in Listeners
Always wrap listener logic in try-catch blocks to prevent one failing listener from affecting others.

```typescript
import type { Block } from 'streembit-bc-types';

eventBus.on(EVENTS.BLOCK_FINALIZED, (block: Block, index: number, hash: string, txIds: string[]) => {
  try {
    processBlock(block);
  } catch (error) {
    console.error('Error processing block:', error);
  }
});
```

#### 4. Always Use a Unique Request ID
Generate a new request ID for every request; a reused ID lets one answer be taken for another.

#### 5. Set Up the Response Listener Before Emitting the Request
Register the listener for `response.<requestId>` first, then emit the request, so the answer cannot arrive before the listener exists.

## Available Events

See [src/events.ts](./src/events.ts) for the complete list of available events with detailed documentation for each event including:
- Event purpose and behavior
- Source components that emit the event
- Consumer components that listen to the event
- Parameter types and descriptions

## API Reference

### Default Export: `eventBus`

The singleton EventHandler instance.

#### Methods

##### `emit<K>(event: K, ...args): boolean`
Emit an event with type-safe parameters.

##### `on<K>(event: K, listener: Function): this`
Register a listener for an event.

##### `once<K>(event: K, listener: Function): this`
Register a one-time listener for an event.

##### `off<K>(event: K, listener: Function): this`
Remove a listener for an event.

### Named Exports

#### `EVENTS`
Object containing all event name constants.

#### `BlockchainEvents` (Type)
TypeScript type definition for all events and their signatures.

#### `REQUESTS`
Object containing the request name constant `VALIDATE_SET`: the Accountable Node asks a validator to validate a set of transactions.

#### `REQUEST_ERROR_REASON`
The reasons a request can fail: `validation` or `system`.

#### Other exported types
- `Requests`, `RequestPayloads`, `ReplyPayloads`: the request and reply types of each request in `REQUESTS`.
- `RequestErrorReason`, `RequestFailure`, `SetReplyPayload`: the failure and set-validation reply types.
- The payload types of the individual events, for example `SubmitTransactionPayload`, `ContractStorageGetPayload` and `ContractCryptoVerifyPayload`. See [src/index.ts](./src/index.ts) for the full list.

## TypeScript Support

This package is written in TypeScript and provides full type definitions. When you use the event constants, TypeScript will:

1. Autocomplete event names
2. Enforce correct parameter types when emitting
3. Infer correct parameter types in listener callbacks
4. Catch type errors at compile time

```typescript
import type { Block } from 'streembit-bc-types';

// TypeScript knows the exact signature
eventBus.on(EVENTS.BLOCK_FINALIZED, (block, index, hash, txIds) => {
  // block: Block
  // index: number
  // hash: string
  // txIds: string[]
});
```

## Build

```bash
npm install
npm run build
```

`npm install` also builds the package into `dist`.

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate coverage report:

```bash
npm run test:coverage
```

## License

MIT. See [LICENSE](LICENSE).

## Contributing

Contributions are welcome! Please ensure all tests pass and add tests for new functionality.

## Support

For issues and questions, please open an issue on the [GitHub repository](https://github.com/streembit/streembit-bc-events/issues).