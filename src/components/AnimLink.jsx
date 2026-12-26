import UseAnimations from 'react-useanimations';
import './AnimLink.css';

/*
 * A link or button whose animated icon (useanimations.com, MIT) plays when the whole
 * control is hovered or focused. The library keeps icons still under reduced motion.
 */
export default function AnimLink({ as: Tag = 'a', icon, size = 22, interaction, onClick, children, ...props }) {
  return (
    <UseAnimations
      animation={icon}
      size={size}
      interaction={interaction}
      onClick={onClick}
      render={(events, anim) => (
        <Tag {...props} {...events}>
          <span {...anim} />
          {children}
        </Tag>
      )}
    />
  );
}
