'use client';
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { db } from '@/firebaseConfig';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import Swal from 'sweetalert2';

export default function AdminDeliveryFeesPage() {
  const [feesList, setFeesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [stateInput, setStateInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [feeInput, setFeeInput] = useState('');

  // Fetch Delivery Fees on Mount
  const fetchFees = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, "deliveryFees"));
      const data = querySnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      setFeesList(data);
    } catch (error) {
      console.error("Error fetching delivery fees:", error);
      Swal.fire('Error', 'Failed to load delivery fees.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFees();
  }, []);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingId(null);
    setStateInput('');
    setCityInput('');
    setFeeInput('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item) => {
    setEditingId(item.id);
    setStateInput(item.state || '');
    setCityInput(item.city || '');
    setFeeInput(item.fee || '');
    setIsModalOpen(true);
  };

  // Save (Create or Update) Handler
  const handleSaveFee = async (e) => {
    e.preventDefault();
    if (!stateInput.trim() || feeInput === '') {
      Swal.fire('Validation Error', 'State and Fee amount are required.', 'warning');
      return;
    }

    try {
      const payload = {
        state: stateInput.trim(),
        city: cityInput.trim() || 'All',
        fee: Number(feeInput)
      };

      if (editingId) {
        // Update
        const docRef = doc(db, "deliveryFees", editingId);
        await updateDoc(docRef, payload);
        Swal.fire('Updated!', 'Delivery fee has been updated successfully.', 'success');
      } else {
        // Create
        await addDoc(collection(db, "deliveryFees"), payload);
        Swal.fire('Created!', 'New delivery fee rule added successfully.', 'success');
      }

      setIsModalOpen(false);
      fetchFees();
    } catch (error) {
      console.error("Error saving delivery fee:", error);
      Swal.fire('Error', 'Failed to save delivery fee.', 'error');
    }
  };

  // Delete Handler
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: 'Are you sure?',
      text: 'This delivery fee rule will be permanently deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    });

    if (confirm.isConfirmed) {
      try {
        await deleteDoc(doc(db, "deliveryFees", id));
        Swal.fire('Deleted!', 'Rule has been removed.', 'success');
        fetchFees();
      } catch (error) {
        console.error("Error deleting fee:", error);
        Swal.fire('Error', 'Failed to delete fee rule.', 'error');
      }
    }
  };

  if (loading) {
    return <LoadingText>Loading Delivery Fee Rules...</LoadingText>;
  }

  return (
    <Container>
      <HeaderRow>
        <PageTitle>Manage Delivery Fees 🚚</PageTitle>
        <PrimaryButton onClick={handleOpenAddModal}>+ Add New Fee Rule</PrimaryButton>
      </HeaderRow>

      <Card>
        {feesList.length === 0 ? (
          <EmptyText>No delivery fee rules configured yet. Add one above.</EmptyText>
        ) : (
          <TableResponsiveWrapper>
            <Table>
              <thead>
                <tr>
                  <th>State / Region</th>
                  <th>City / Area</th>
                  <th>Delivery Fee</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {feesList.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.state}</strong></td>
                    <td>{item.city || 'All'}</td>
                    <td>₦{Number(item.fee || 0).toLocaleString()}</td>
                    <td>
                      <ActionGroup>
                        <EditButton onClick={() => handleOpenEditModal(item)}>Edit</EditButton>
                        <DeleteButton onClick={() => handleDelete(item.id)}>Delete</DeleteButton>
                      </ActionGroup>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableResponsiveWrapper>
        )}
      </Card>

      {/* CRUD Modal */}
      {isModalOpen && (
        <ModalOverlay onClick={() => setIsModalOpen(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editingId ? 'Edit Delivery Fee' : 'Add Delivery Fee Rule'}</ModalTitle>
            <Form onSubmit={handleSaveFee}>
              <FormGroup>
                <Label>State / Province *</Label>
                <Input 
                  type="text" 
                  placeholder="e.g. Lagos, Rivers, Abuja" 
                  value={stateInput} 
                  onChange={(e) => setStateInput(e.target.value)} 
                  required 
                />
              </FormGroup>

              <FormGroup>
                <Label>City / Specific Area (Optional)</Label>
                <Input 
                  type="text" 
                  placeholder="e.g. Ikeja, Lekki (leave blank for All)" 
                  value={cityInput} 
                  onChange={(e) => setCityInput(e.target.value)} 
                />
              </FormGroup>

              <FormGroup>
                <Label>Delivery Fee Amount (₦) *</Label>
                <Input 
                  type="number" 
                  placeholder="e.g. 3500" 
                  value={feeInput} 
                  onChange={(e) => setFeeInput(e.target.value)} 
                  required 
                />
              </FormGroup>

              <ModalActionRow>
                <CancelButton type="button" onClick={() => setIsModalOpen(false)}>Cancel</CancelButton>
                <PrimaryButton type="submit">{editingId ? 'Update Rule' : 'Save Rule'}</PrimaryButton>
              </ModalActionRow>
            </Form>
          </ModalContent>
        </ModalOverlay>
      )}
    </Container>
  );
}

// --- Styled Components (Max 5px Spacing & Padding Enforcement) ---

const Container = styled.div`
  max-width: 1000px;
  margin: 5px auto;
  padding: 0 5px;
  box-sizing: border-box;
  color: #1a1a1a;
  width: 100%;
`;

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
  flex-wrap: wrap;
  gap: 5px;
`;

const PageTitle = styled.h2`
  font-size: 1.5rem;
  color: #2563eb;
  font-weight: 800;
  margin: 0;
`;

const PrimaryButton = styled.button`
  background: #2563eb;
  color: #ffffff;
  border: 1px solid #D4AF37;
  padding: 5px;
  border-radius: 5px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  &:hover {
    background: #D4AF37;
    color: #2563eb;
  }
`;

const Card = styled.div`
  background: #ffffff;
  border: 1px solid #e2e2e2;
  border-top: 4px solid #2563eb;
  border-radius: 5px;
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.03);
  overflow: hidden;
  width: 100%;
  box-sizing: border-box;
  padding: 5px;
`;

const TableResponsiveWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.9rem;

  th {
    background: #f4f6f9;
    color: #333;
    padding: 5px;
    font-weight: 600;
    border-bottom: 1px solid #e2e2e2;
  }

  td {
    padding: 5px;
    border-bottom: 1px solid #eee;
    color: #444;
  }
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 5px;
`;

const EditButton = styled.button`
  background: #f59e0b;
  color: #fff;
  border: none;
  padding: 5px;
  border-radius: 5px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  &:hover { opacity: 0.9; }
`;

const DeleteButton = styled.button`
  background: #ef4444;
  color: #fff;
  border: none;
  padding: 5px;
  border-radius: 5px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  &:hover { opacity: 0.9; }
`;

const EmptyText = styled.p`
  text-align: center;
  padding: 5px;
  color: #666;
  margin: 0;
`;

const LoadingText = styled.p`
  text-align: center;
  padding: 5px;
  font-size: 1.1rem;
  color: #2563eb;
  font-weight: 600;
`;

// Modal Styles
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 5px;
`;

const ModalContent = styled.div`
  background: #ffffff;
  border-radius: 5px;
  padding: 5px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  gap: 5px;
  box-sizing: border-box;
`;

const ModalTitle = styled.h3`
  margin: 0;
  font-size: 1.2rem;
  color: #2563eb;
  font-weight: 700;
  border-bottom: 1px solid #eee;
  padding-bottom: 5px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const Label = styled.label`
  font-size: 0.8rem;
  font-weight: 600;
  color: #444;
`;

const Input = styled.input`
  padding: 5px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 0.9rem;
  outline: none;
  &:focus {
    border-color: #2563eb;
  }
`;

const ModalActionRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 5px;
  margin-top: 5px;
`;

const CancelButton = styled.button`
  background: #e2e8f0;
  color: #334155;
  border: none;
  padding: 5px;
  border-radius: 5px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  &:hover { background: #cbd5e1; }
`;