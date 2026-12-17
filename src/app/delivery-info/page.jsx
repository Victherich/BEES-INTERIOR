'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '@/components/CartContext';
import Swal from 'sweetalert2';

export default function DeliveryDetailsPage() {
  const router = useRouter();
  const { cart, cartSubtotal } = useCart();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Nigeria',
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('selectedAddress');
      if (saved) {
        const parsed = JSON.parse(saved);
        setFormData((prev) => ({ ...prev, ...parsed }));
      }
    } catch (err) {
      console.error('Error loading saved address:', err);
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const snap = await getDoc(doc(db, 'users', user.uid));
          const data = snap.exists() ? snap.data() : {};
          setFormData((prev) => ({
            ...prev,
            fullName: prev.fullName || data.fullName || user.displayName || '',
            email: prev.email || user.email || data.email || '',
            phone: prev.phone || data.phone || user.phoneNumber || '',
          }));
        } catch (err) {
          console.error('Error prefilling user profile:', err);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.street.trim() || !formData.city.trim() || !formData.state.trim()) {
      Swal.fire('Missing Details', 'Please fill in your name, phone number, street address, city, and state.', 'warning');
      return;
    }

    const normalizedAddress = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      street: formData.street.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      postalCode: formData.postalCode.trim(),
      country: formData.country.trim() || 'Nigeria',
    };

    localStorage.setItem('selectedAddress', JSON.stringify(normalizedAddress));
    router.push('/order-summary');
  };

  return (
    <PageWrapper>
      <FormHeader>
        <Title>Delivery Details</Title>
        <Subtitle>Enter your contact and delivery address to continue to your order summary.</Subtitle>
      </FormHeader>

      <FormLayout>
        <FormCard onSubmit={handleSubmit}>
          <SectionHeading>Personal Details</SectionHeading>
          <FieldGrid>
            <Field>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input id="fullName" name="fullName" type="text" value={formData.fullName} onChange={handleChange} placeholder="Enter full name" required />
            </Field>
            <Field>
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" />
            </Field>
            <Field>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="e.g. 08012345678" required />
            </Field>
          </FieldGrid>

          <SectionHeading>Delivery Address</SectionHeading>
          <FieldGrid>
            <Field fullWidth>
              <Label htmlFor="street">Street Address *</Label>
              <Input id="street" name="street" type="text" value={formData.street} onChange={handleChange} placeholder="House number, street name, landmark" required />
            </Field>
            <Field>
              <Label htmlFor="city">City / LGA *</Label>
              <Input id="city" name="city" type="text" value={formData.city} onChange={handleChange} placeholder="e.g. Ikeja, Lekki" required />
            </Field>
            <Field>
              <Label htmlFor="state">State *</Label>
              <Input id="state" name="state" type="text" value={formData.state} onChange={handleChange} placeholder="e.g. Lagos" required />
            </Field>
            <Field>
              <Label htmlFor="postalCode">Postal Code</Label>
              <Input id="postalCode" name="postalCode" type="text" value={formData.postalCode} onChange={handleChange} placeholder="Optional" />
            </Field>
            <Field>
              <Label htmlFor="country">Country</Label>
              <Input id="country" name="country" type="text" value={formData.country} onChange={handleChange} />
            </Field>
          </FieldGrid>

          <ActionsRow>
            <BackButton type="button" onClick={() => router.push('/cart')}>Back to Cart</BackButton>
            <SubmitButton type="submit">Continue to Order Summary</SubmitButton>
          </ActionsRow>
        </FormCard>

        <SideSummary>
          <SideTitle>Items in Cart ({cart.length})</SideTitle>
          <SideRow>
            <span>Subtotal</span>
            <span>₦{cartSubtotal.toLocaleString()}</span>
          </SideRow>
          <SideNote>Delivery fee is calculated on the next step based on your state and city.</SideNote>
        </SideSummary>
      </FormLayout>
    </PageWrapper>
  );
}

const PageWrapper = styled.div`
  max-width: 1000px;
  margin: 10px auto;
  padding: 5px;
  box-sizing: border-box;
`;

const FormHeader = styled.div`
  margin-bottom: 10px;
  border-bottom: 2px solid #2563EB;
  padding-bottom: 5px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.5rem;
  color: #1E293B;
`;

const Subtitle = styled.p`
  margin: 4px 0 0 0;
  font-size: 0.9rem;
  color: #64748B;
`;

const FormLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;

  @media (min-width: 860px) {
    grid-template-columns: 1fr 300px;
  }
`;

const FormCard = styled.form`
  background: #ffffff;
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  padding: 10px;
  box-sizing: border-box;
`;

const SectionHeading = styled.h2`
  margin: 8px 0 6px 0;
  font-size: 1rem;
  color: #2563EB;
  &:first-child {
    margin-top: 0;
  }
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;

  @media (min-width: 600px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  ${(props) => props.fullWidth && `
    @media (min-width: 600px) {
      grid-column: span 2;
    }
  `}
`;

const Label = styled.label`
  font-size: 0.8rem;
  font-weight: 600;
  color: #334155;
`;

const Input = styled.input`
  padding: 8px;
  border: 1px solid #CBD5E1;
  border-radius: 5px;
  font-size: 0.9rem;
  outline: none;
  &:focus {
    border-color: #2563EB;
  }
`;

const ActionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
`;

const BackButton = styled.button`
  padding: 10px 14px;
  border: 1px solid #CBD5E1;
  background: #F8FAFC;
  color: #1E293B;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
`;

const SubmitButton = styled.button`
  padding: 10px 16px;
  border: none;
  background: #2563EB;
  color: #ffffff;
  border-radius: 6px;
  font-weight: 700;
  cursor: pointer;
  &:hover {
    background: #1D4ED8;
  }
`;

const SideSummary = styled.div`
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  padding: 10px;
  height: fit-content;
`;

const SideTitle = styled.h3`
  margin: 0 0 8px 0;
  font-size: 1rem;
  color: #1E293B;
`;

const SideRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-weight: 700;
  color: #1E293B;
  margin-bottom: 6px;
`;

const SideNote = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: #64748B;
`;