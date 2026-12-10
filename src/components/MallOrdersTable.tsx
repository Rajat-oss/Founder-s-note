import React from "react";
import { RefreshCw, ShoppingBag } from "lucide-react";
import { MallOrder } from "../types/rewards";

interface MallOrdersTableProps {
  orders: MallOrder[];
  onRefresh: () => void;
}

export const MallOrdersTable: React.FC<MallOrdersTableProps> = ({
  orders,
  onRefresh,
}) => {
  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 16,
        padding: "20px 22px",
        border: "1px solid #eceef2",
        marginBottom: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ShoppingBag size={18} color="#18181b" />
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
            Cikka Mall Customer Orders & Rewards ({orders.length})
          </h2>
        </div>
        <button
          onClick={onRefresh}
          aria-label="Refresh mall orders"
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            border: "none",
            backgroundColor: "#f3f4f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#374151",
          }}
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {orders.length === 0 ? (
        <p style={{ fontSize: 13, color: "#6b7280", padding: "12px 0" }}>
          No Cikka Mall orders found yet.
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #f3f4f6", color: "#9ca3af", fontSize: 12 }}>
                <th style={{ padding: "10px 8px", fontWeight: 500 }}>Customer</th>
                <th style={{ padding: "10px 8px", fontWeight: 500 }}>Delivery Address</th>
                <th style={{ padding: "10px 8px", fontWeight: 500 }}>Order & Items</th>
                <th style={{ padding: "10px 8px", fontWeight: 500 }}>Amount</th>
                <th style={{ padding: "10px 8px", fontWeight: 500 }}>Reward Earned</th>
                <th style={{ padding: "10px 8px", fontWeight: 500 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  style={{
                    borderBottom: "1px solid #f9fafb",
                    fontSize: 13,
                    color: "#111827",
                    verticalAlign: "top",
                  }}
                >
                  <td style={{ padding: "12px 8px" }}>
                    <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                    <div style={{ fontSize: 12, color: "#4b5563" }}>{order.customerPhone}</div>
                  </td>
                  <td style={{ padding: "12px 8px", maxWidth: 220 }}>
                    <div style={{ fontSize: 12, color: "#374151", lineHeight: 1.4 }}>
                      {order.shippingAddress}
                    </div>
                    <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                      {order.customerCity} {order.pincode !== "—" ? `· ${order.pincode}` : ""}
                    </div>
                  </td>
                  <td style={{ padding: "12px 8px", maxWidth: 240 }}>
                    <div style={{ fontWeight: 600, fontSize: 12, color: "#4b5563" }}>
                      #{order.orderNumber}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 4 }}>
                      {order.items.map((it) => (
                        <div key={it.id} style={{ fontSize: 12, color: "#111827" }}>
                          {it.title} <span style={{ color: "#6b7280" }}>×{it.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: "12px 8px" }}>
                    <div style={{ fontWeight: 600 }}>
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </div>
                    {order.rawProductPrice !== undefined && (
                      <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                        Raw: ₹{order.rawProductPrice.toLocaleString("en-IN")}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: "12px 8px" }}>
                    <div style={{ fontWeight: 600, color: "#16a34a" }}>
                      ₹{order.cashbackEarned} Cashback
                    </div>
                    <div style={{ fontSize: 12, color: "#374151" }}>
                      {order.ciPointsEarned} CI Points
                    </div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>
                      {order.rewardStatus === "CREDITED" ? "Credited" : "Pending Delivery"}
                    </div>
                  </td>
                  <td style={{ padding: "12px 8px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 10px",
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 600,
                        backgroundColor:
                          order.status === "DELIVERED" ? "#dcfce7" : "#f3f4f6",
                        color:
                          order.status === "DELIVERED" ? "#166534" : "#374151",
                      }}
                    >
                      {order.status}
                    </span>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 4 }}>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
