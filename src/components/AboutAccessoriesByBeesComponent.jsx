import React from 'react';
import styled from 'styled-components';
import { Fade } from 'react-awesome-reveal';

// --- THEME CONSTANTS ---
const primaryGold = '#D4AF37';
const primaryBlue = '#1E3A8A';
const goldGradient = 'linear-gradient(135deg, #FFDF73 0%, #D4AF37 50%, #AA7C11 100%)';
const blueGradient = 'linear-gradient(135deg, #3B82F6 0%, #1E3A8A 50%, #0F172A 100%)';
const accentGradient = 'linear-gradient(135deg, #3B82F6 0%, #D4AF37 100%)';

// --- STYLED COMPONENTS ---
const AboutSection = styled.section`
  background: #FFFFFF;
  padding: 20px 15px;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02);
  border: 1px solid rgba(226, 232, 240, 0.8);
`;

const AboutGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  align-items: center;

  @media(max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const AboutImage = styled.img`
  width: 100%;
  height: 380px;
  object-fit: cover;
  border-radius: 6px;
  box-shadow: 0 8px 25px rgba(30, 58, 138, 0.15);
`;

const AboutContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const AboutBadge = styled.span`
  background: ${accentGradient};
  color: #FFFFFF;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  display: inline-block;
  align-self: flex-start;
  box-shadow: 0 2px 10px rgba(212, 175, 55, 0.3);
`;

const AboutTitle = styled.h2`
  font-size: clamp(22px, 3vw, 32px);
  font-weight: 800;
  background: ${blueGradient};
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0;
  line-height: 1.2;
`;

const AboutText = styled.p`
  font-size: 13px;
  color: #334155;
  line-height: 1.6;
  margin: 0;
`;

const FeatureList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 5px;
`;

const FeatureItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: ${primaryBlue};

  span {
    color: ${primaryGold};
    font-size: 14px;
  }
`;

export default function AboutAccessoriesByBees() {
  return (
    <Fade direction="up" triggerOnce style={{ display: 'contents' }}>
      <AboutSection>
        <AboutGrid>
          <Fade direction="left" triggerOnce style={{ display: 'contents' }}>
            <AboutImage 
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80" 
              alt="Accessories by Bees Luxury Interior Setup" 
            />
          </Fade>
          <Fade direction="right" triggerOnce style={{ display: 'contents' }}>
            <AboutContent>
              <AboutBadge>About Us</AboutBadge>
              <AboutTitle>ABOUT ACCESSORIES BY BEES</AboutTitle>
              <AboutText>
                Welcome to <strong>Accessories by Bees</strong>, your premier destination for luxurious interior decoration, statement furniture, and bespoke home styling accents. We believe that true elegance lies in the details—the carefully chosen vase, the striking lighting fixture, or the harmonious color palette that pulls a room together.
              </AboutText>
              <AboutText>
                Whether you are refreshing a cozy residential corner or outfitting an expansive corporate executive suite, our mission is to deliver curated excellence that mirrors your personal taste and lifestyle sophistication.
              </AboutText>
              <FeatureList>
                <FeatureItem><span>✓</span> Hand-Curated Global Luxury Collections</FeatureItem>
                <FeatureItem><span>✓</span> Bespoke Interior Styling & Consultations</FeatureItem>
                <FeatureItem><span>✓</span> Uncompromising Quality & Timeless Aesthetic</FeatureItem>
              </FeatureList>
            </AboutContent>
          </Fade>
        </AboutGrid>
      </AboutSection>
    </Fade>
  );
}