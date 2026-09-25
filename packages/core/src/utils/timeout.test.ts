import { getTransactionTimeout } from "./index"
import type { NetworkConfig } from "../types"

describe("getTransactionTimeout", () => {
  describe("Web environment (window defined)", () => {
    // Note: In a real test, window would be mocked. For JSDOM environments,
    // window is defined by default, so these tests run in web mode.

    it("returns 30 seconds when no transactionTimeout is configured", () => {
      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(30)
    })

    it("respects explicit transactionTimeout override", () => {
      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
        transactionTimeout: 60,
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(60)
    })

    it("respects custom timeout values (e.g., 300 for mobile)", () => {
      const config: NetworkConfig = {
        network: "custom",
        horizonUrl: "http://localhost:8000",
        sorobanUrl: "http://localhost:8000/soroban/rpc",
        networkPassphrase: "Standalone Network ; February 2017",
        transactionTimeout: 300,
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(300)
    })

    it("handles transactionTimeout of 0 (immediate expiry, edge case)", () => {
      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
        transactionTimeout: 0,
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(0)
    })

    it("handles very large timeout values", () => {
      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
        transactionTimeout: 3600, // 1 hour
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(3600)
    })

    it("ignores undefined transactionTimeout and uses default", () => {
      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
        transactionTimeout: undefined,
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(30)
    })
  })

  describe("Web vs Native detection", () => {
    it("uses web default (30s) when window is defined", () => {
      // In JSDOM, window is always defined
      expect(typeof window).toBe("object")

      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(30)
    })

    it("prefers explicit transactionTimeout over platform detection", () => {
      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
        transactionTimeout: 180,
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(180)
    })
  })

  describe("NetworkConfig variants", () => {
    it("works with mainnet config", () => {
      const config: NetworkConfig = {
        network: "mainnet",
        horizonUrl: "https://horizon.stellar.org",
        sorobanUrl: "https://soroban-mainnet.stellar.org",
        networkPassphrase: "Public Global Stellar Network ; September 2015",
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(30)
    })

    it("works with custom network config", () => {
      const config: NetworkConfig = {
        network: "custom",
        horizonUrl: "http://localhost:8000",
        sorobanUrl: "http://localhost:8000/soroban/rpc",
        networkPassphrase: "Standalone Network ; February 2017",
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(30)
    })

    it("works with overridden SDF endpoints", () => {
      const config: NetworkConfig = {
        network: "testnet",
        horizonUrl: "https://my-horizon.example.com",
        sorobanUrl: "https://my-soroban.example.com",
        networkPassphrase: "Test SDF Network ; September 2015",
        transactionTimeout: 120,
      }

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(120)
    })
  })

  describe("Backward compatibility", () => {
    it("returns sensible default when config has no transactionTimeout field (legacy)", () => {
      // Simulates older NetworkConfig that doesn't have transactionTimeout
      const config = {
        network: "testnet",
        horizonUrl: "https://horizon-testnet.stellar.org",
        sorobanUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
        // transactionTimeout is undefined
      } as NetworkConfig

      const timeout = getTransactionTimeout(config)
      expect(timeout).toBe(30)
    })
  })
})
