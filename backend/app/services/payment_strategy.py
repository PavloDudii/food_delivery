"""Payment strategies for different payment methods."""

from abc import ABC, abstractmethod
from typing import Dict


class PaymentStrategy(ABC):
    """Abstract payment strategy interface."""

    @abstractmethod
    async def process_payment(self, amount: float, **kwargs) -> Dict[str, any]:
        """Process payment and return result."""
        pass


class CashPayment(PaymentStrategy):
    """Cash payment strategy."""

    async def process_payment(self, amount: float, **kwargs) -> Dict[str, any]:
        """Process cash payment."""
        return {
            "method": "cash",
            "amount": amount,
            "status": "pending",
            "message": "Cash payment will be collected on delivery",
        }


class OnlinePayment(PaymentStrategy):
    """Online payment strategy."""

    async def process_payment(self, amount: float, **kwargs) -> Dict[str, any]:
        """Process online payment."""
        # In real application, integrate with payment gateway
        return {
            "method": "online",
            "amount": amount,
            "status": "completed",
            "transaction_id": f"TXN-{hash(str(amount))}",
            "message": "Payment processed successfully",
        }


class CardPayment(PaymentStrategy):
    """Card payment strategy."""

    async def process_payment(self, amount: float, **kwargs) -> Dict[str, any]:
        """Process card payment."""
        # In real application, integrate with payment gateway
        card_number = kwargs.get("card_number", "****")
        return {
            "method": "card",
            "amount": amount,
            "status": "completed",
            "card_last_four": (
                card_number[-4:] if len(card_number) >= 4 else "****"
            ),
            "message": "Card payment processed successfully",
        }


class PaymentFactory:
    """Factory for creating payment strategy instances."""

    @staticmethod
    def get_payment_strategy(payment_method: str) -> PaymentStrategy:
        """Get payment strategy based on payment method."""
        strategies = {
            "cash": CashPayment,
            "online": OnlinePayment,
            "card": CardPayment,
        }

        strategy_class = strategies.get(payment_method.lower())
        if not strategy_class:
            raise ValueError(f"Unsupported payment method: {payment_method}")

        return strategy_class()
