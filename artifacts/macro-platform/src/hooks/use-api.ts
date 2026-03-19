import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  MOCK_PRODUCTS, 
  MOCK_REGIONS, 
  MOCK_INDICATORS, 
  MOCK_SOURCES,
  MOCK_SUBSCRIPTIONS,
  MOCK_CHART_DATA,
  MOCK_CHAT_HISTORY
} from '@/lib/mockData';

// Simulated delay to make UI feel real
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      await delay(600);
      return MOCK_PRODUCTS;
    }
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['products', id],
    queryFn: async () => {
      await delay(500);
      return MOCK_PRODUCTS.find(p => p.id === id) || null;
    },
    enabled: !!id
  });
}

export function useChartData(productId: string) {
  return useQuery({
    queryKey: ['chart-data', productId],
    queryFn: async () => {
      await delay(800);
      return MOCK_CHART_DATA;
    },
    enabled: !!productId
  });
}

export function useMetadata() {
  return useQuery({
    queryKey: ['metadata'],
    queryFn: async () => {
      await delay(400);
      return {
        regions: MOCK_REGIONS,
        indicators: MOCK_INDICATORS,
        sources: MOCK_SOURCES
      };
    }
  });
}

export function useSubscriptions() {
  return useQuery({
    queryKey: ['subscriptions'],
    queryFn: async () => {
      await delay(700);
      return MOCK_SUBSCRIPTIONS;
    }
  });
}

export function useChatHistory() {
  return useQuery({
    queryKey: ['chat-history'],
    queryFn: async () => {
      await delay(300);
      return MOCK_CHAT_HISTORY;
    }
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      await delay(2000); // Longer delay to simulate data generation job
      const newProduct = {
        id: `prod_${Math.random().toString(36).substr(2, 9)}`,
        name: data.name || 'New Custom Data Product',
        description: 'Generated based on user specifications.',
        createdAt: new Date().toISOString(),
        status: 'active',
        indicators: data.indicators || [],
        regions: data.regions || [],
        metrics: {
          momentum: Math.random(),
          volatility: Math.random(),
          regime: 'Transition',
          surpriseScore: (Math.random() - 0.5) * 2
        }
      };
      return newProduct;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });
}
