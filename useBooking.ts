import { useState, useCallback } from 'react';
import axios from 'axios';
import { isConnected, getPublicKey, signTransaction } from "@stellar/freighter-api";
import { TransactionBuilder, Server, Networks } from "@stellar/stellar-sdk";

export interface Appointment {
  id: string;
  doctorName: string;
  date: string;
  status: 'pending' | 'confirmed' | 'completed';
  amount: string;
}

export const useBooking = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
  const HORIZON_URL = 'https://horizon-testnet.stellar.org';

  const fetchAppointments = useCallback(async (userId: string) => {
    setIsLoading(true);
    try {
      const { data } = await axios.get<Appointment[]>(`${API_URL}/appointments/${userId}`);
      setAppointments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  }, [API_URL]);

  const bookAppointment = async (doctorPublicKey: string, amount: string) => {
    setIsLoading(true);
    try {
      // 1. Check Wallet Connection
      if (!(await isConnected())) throw new Error("Freighter not found");
      const userPublicKey = await getPublicKey();

      // 2. Prepare Transaction via Backend (Java Core)
      const { data: { xdr } } = await axios.post(`${API_URL}/transactions/create-booking`, {
        userPublicKey,
        doctorPublicKey,
        amount
      });

      // 3. Sign with Stellar Wallet
      const signedXdr = await signTransaction(xdr, { network: "TESTNET" });

      // 4. Submit to Horizon
      const server = new Server(HORIZON_URL);
      await server.submitTransaction(TransactionBuilder.fromXDR(signedXdr, Networks.TESTNET));
      
      return { success: true };
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    appointments,
    isLoading,
    error,
    fetchAppointments,
    bookAppointment
  };
};