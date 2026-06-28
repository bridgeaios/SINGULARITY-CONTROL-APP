import unittest

class TreasuryEngine:
    def __init__(self, initial_balance=0.0):
        self.balance = initial_balance
        self.growth_rate = 0.005  # 0.5% per cycle
    
    def cycle(self, agent_revenue=0.0, marketplace_revenue=0.0, service_revenue=0.0, 
              operational_costs=0.0, ubi_costs=0.0, reward_costs=0.0):
        
        # Revenue Equation
        R_n = agent_revenue + marketplace_revenue + service_revenue
        
        # Cost Equation
        C_n = operational_costs + ubi_costs + reward_costs
        
        # Growth Equation
        G_n = self.balance * self.growth_rate
        
        # Balance Evolution Equation
        self.balance = self.balance + R_n - C_n + G_n
        return self.balance

class TestTreasuryDeterministic(unittest.TestCase):
    
    def test_1_growth_without_revenue(self):
        engine = TreasuryEngine(initial_balance=1000000)
        result = engine.cycle()
        self.assertEqual(result, 1005000)
        
    def test_2_agent_revenue_accumulation(self):
        engine = TreasuryEngine(initial_balance=0)
        result = engine.cycle(agent_revenue=2000)
        self.assertEqual(result, 2000)
        
    def test_3_marketplace_agent_growth_combined(self):
        engine = TreasuryEngine(initial_balance=5000000)
        result = engine.cycle(agent_revenue=2000, marketplace_revenue=8000, operational_costs=5000)
        self.assertEqual(result, 5030000)
        
    def test_4_ubi_distribution_no_break(self):
        engine = TreasuryEngine(initial_balance=5030000)
        result = engine.cycle(agent_revenue=2000, marketplace_revenue=8000, ubi_costs=3000)
        self.assertEqual(result, 5062150)
        
    def test_5_global_target_projection(self):
        engine = TreasuryEngine(initial_balance=5000000)
        
        for _ in range(365):
            engine.cycle(agent_revenue=2000, marketplace_revenue=8000, operational_costs=5000)
            
        # Add expansions manually as defined in the projection
        agent_expansion_revenue = 40000 * 0.20 * 365
        marketplace_expansion_revenue = 8000 * 2 * 365
        
        projected_balance = engine.balance + agent_expansion_revenue + marketplace_expansion_revenue
        projected_reinvested = projected_balance * 1.30
        
        # Due to floating point differences, check within a tiny delta
        self.assertAlmostEqual(projected_reinvested, 58214811.23, delta=1000)

if __name__ == '__main__':
    unittest.main()
